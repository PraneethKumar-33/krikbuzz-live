import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { askTheMatch } from "../ai/askMatch.js";
import { moderateChatMessage } from "../ai/moderation.js";
import { DuplicateError, type MatchRepository } from "../db/types.js";
import { isOverLocked, isValidBucket } from "../engine/predictionEngine.js";
import { buildFactsSnapshot, buildMatchScorecard } from "../engine/scorecardEngine.js";
import type { BallSimulator } from "../engine/simulator.js";
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthenticatedRequest
} from "../middleware/auth.js";
import { SlidingWindowRateLimiter } from "../middleware/rateLimit.js";
import type { WsHub } from "../realtime/wsHub.js";

const predictionSchema = z.object({
  innings: z.coerce.number().int().min(1).max(2),
  over: z.coerce.number().int().min(1).max(20),
  bucket: z.string()
});

const chatSchema = z.object({
  text: z.string().trim().min(1, "Message cannot be empty.").max(300, "Message must be 300 characters or fewer.")
});

const askSchema = z.object({
  question: z.string().trim().min(2, "Please enter a question.").max(300, "Question is too long.")
});

const simulateSchema = z
  .object({
    runs: z.coerce.number().int().min(0).max(6).optional(),
    wicket: z.boolean().optional(),
    wicketType: z
      .enum(["caught", "bowled", "lbw", "caught_and_bowled", "stumped", "run_out"])
      .optional(),
    extra: z.enum(["wide", "no_ball", "bye", "leg_bye"]).nullable().optional(),
    extraRuns: z.coerce.number().int().min(1).max(7).optional()
  })
  .optional();

export function createMatchesRouter(
  repo: MatchRepository,
  wsHub: WsHub,
  simulator: BallSimulator
): Router {
  const router = Router();
  // M5: 5 chat messages per 10 seconds per user
  const chatLimiter = new SlidingWindowRateLimiter(5, 10_000);
  // Protect /ask from spam while allowing generous use
  const askLimiter = new SlidingWindowRateLimiter(20, 60_000);

  setInterval(() => {
    chatLimiter.cleanup();
    askLimiter.cleanup();
  }, 60_000).unref();

  // GET /api/matches
  router.get("/", async (_req, res) => {
    const matches = await repo.listMatches();
    const enriched = await Promise.all(
      matches.map(async (m) => {
        const loopBalls = await repo.getBallsForLoop(m.id, m.loopNumber);
        const scorecard = buildMatchScorecard(m, loopBalls);
        return {
          ...m,
          scorecard: {
            runs: scorecard.runs,
            wickets: scorecard.wickets,
            overs: scorecard.overs,
            runRate: scorecard.runRate,
            battingTeam: scorecard.activeInnings.battingTeam,
            bowlingTeam: scorecard.activeInnings.bowlingTeam,
            target: scorecard.target,
            resultText: scorecard.resultText,
            winProbability: scorecard.winProbability,
            attendance: scorecard.attendance,
            lastSeq: m.lastSeq
          }
        };
      })
    );
    res.json({ matches: enriched });
  });

  // GET /api/matches/history (registered BEFORE /:id so "history" isn't treated as a match id)
  router.get("/history", async (req, res) => {
    const format = typeof req.query.format === "string" ? req.query.format : undefined;
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const rawLimit = Number(req.query.limit);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(200, rawLimit) : 100;
    const history = await repo.listMatchHistory({ format, category, search, limit });
    res.json({ history, total: history.length });
  });

  // GET /api/matches/history/:historyId
  router.get("/history/:historyId", async (req, res) => {
    const record = await repo.getMatchHistoryById(String(req.params.historyId));
    if (!record) {
      res.status(404).json({ error: "Archived match record not found." });
      return;
    }
    res.json({ record });
  });

  // GET /api/matches/:id
  router.get("/:id", async (req, res) => {
    const match = await repo.getMatch(req.params.id);
    if (!match) {
      res.status(404).json({ error: "Match not found." });
      return;
    }
    const loopBalls = await repo.getBallsForLoop(match.id, match.loopNumber);
    const scorecard = buildMatchScorecard(match, loopBalls);
    res.json({ match, scorecard, recentBalls: loopBalls.slice(-30).reverse() });
  });

  // GET /api/matches/:id/balls?since=<seq>
  router.get("/:id/balls", async (req, res) => {
    const match = await repo.getMatch(req.params.id);
    if (!match) {
      res.status(404).json({ error: "Match not found." });
      return;
    }
    const rawSince = req.query.since;
    const parsedSince = rawSince !== undefined ? Number(rawSince) : 0;
    const sinceSeq = Number.isFinite(parsedSince) && parsedSince >= 0 ? Math.floor(parsedSince) : 0;
    const balls = await repo.getBallsSince(match.id, sinceSeq);
    res.json({ balls, lastSeq: match.lastSeq, loopNumber: match.loopNumber });
  });

  // GET /api/matches/:id/predictions/me
  router.get("/:id/predictions/me", requireAuth, async (req: AuthenticatedRequest, res) => {
    const match = await repo.getMatch(String(req.params.id));
    if (!match) {
      res.status(404).json({ error: "Match not found." });
      return;
    }
    const predictions = await repo.getUserPredictions(match.id, req.user!.sub, match.loopNumber);
    res.json({ predictions, loopNumber: match.loopNumber });
  });

  // POST /api/matches/:id/predictions { innings, over, bucket }
  router.post("/:id/predictions", requireAuth, async (req: AuthenticatedRequest, res) => {
    const match = await repo.getMatch(String(req.params.id));
    if (!match) {
      res.status(404).json({ error: "Match not found." });
      return;
    }

    const parsed = predictionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid prediction payload." });
      return;
    }
    const { innings, over, bucket } = parsed.data;
    if (!isValidBucket(bucket)) {
      res.status(400).json({ error: "bucket must be one of: '0-5', '6-10', '11+'." });
      return;
    }
    if (over > match.oversPerInnings) {
      res.status(400).json({ error: `over must be between 1 and ${match.oversPerInnings}.` });
      return;
    }
    if (match.status === "completed") {
      res.status(409).json({ error: "Match just finished; wait a moment for the next match loop." });
      return;
    }

    const loopBalls = await repo.getBallsForLoop(match.id, match.loopNumber);
    const lockCheck = isOverLocked(loopBalls, match.currentInnings, innings, over);
    if (lockCheck.locked) {
      res.status(409).json({ error: lockCheck.reason || "Predictions are locked for this over." });
      return;
    }

    try {
      const prediction = await repo.createPrediction({
        id: `pred-${crypto.randomBytes(6).toString("hex")}`,
        matchId: match.id,
        loopNumber: match.loopNumber,
        userId: req.user!.sub,
        innings,
        over,
        bucket
      });
      res.status(201).json({ prediction });
    } catch (err) {
      if (err instanceof DuplicateError) {
        res.status(409).json({ error: err.message });
        return;
      }
      console.error("[predictions] error:", err);
      res.status(500).json({ error: "Failed to save prediction." });
    }
  });

  // GET /api/matches/:id/leaderboard
  router.get("/:id/leaderboard", async (req, res) => {
    const match = await repo.getMatch(req.params.id);
    if (!match) {
      res.status(404).json({ error: "Match not found." });
      return;
    }
    const leaderboard = await repo.getLeaderboard(match.id);
    res.json({ leaderboard });
  });

  // GET /api/matches/:id/chat
  router.get("/:id/chat", async (req, res) => {
    const match = await repo.getMatch(req.params.id);
    if (!match) {
      res.status(404).json({ error: "Match not found." });
      return;
    }
    const messages = await repo.getRecentChatMessages(match.id, 60);
    res.json({ messages });
  });

  // POST /api/matches/:id/chat { text }
  router.post("/:id/chat", requireAuth, async (req: AuthenticatedRequest, res) => {
    const match = await repo.getMatch(String(req.params.id));
    if (!match) {
      res.status(404).json({ error: "Match not found." });
      return;
    }

    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid chat message." });
      return;
    }

    // M5: 5 accepted chat messages per 10 seconds sliding window
    const chatKey = `${match.id}:${req.user!.sub}`;
    const rl = chatLimiter.peek(chatKey);
    if (!rl.allowed) {
      res.setHeader("Retry-After", String(rl.retryAfterSeconds));
      res.status(429).json({
        error: `Rate limit exceeded: max 5 messages per 10 seconds. Try again in ${rl.retryAfterSeconds}s.`,
        retryAfterSeconds: rl.retryAfterSeconds
      });
      return;
    }

    // M5: AI moderation blocks abuse with HTTP 422 before consuming chat quota or persisting
    const verdict = await moderateChatMessage(parsed.data.text);
    if (!verdict.allowed) {
      res.status(422).json({
        error: "Message blocked by moderation.",
        reason: verdict.reason || "Abusive or inappropriate content is not allowed.",
        moderationSource: verdict.source
      });
      return;
    }

    // Re-check atomically after async moderation so parallel bursts can never bypass 5 / 10s
    const postRl = chatLimiter.check(chatKey);
    if (!postRl.allowed) {
      res.setHeader("Retry-After", String(postRl.retryAfterSeconds));
      res.status(429).json({
        error: `Rate limit exceeded: max 5 messages per 10 seconds. Try again in ${postRl.retryAfterSeconds}s.`,
        retryAfterSeconds: postRl.retryAfterSeconds
      });
      return;
    }

    const message = await repo.insertChatMessage({
      id: `msg-${crypto.randomBytes(6).toString("hex")}`,
      matchId: match.id,
      userId: req.user!.sub,
      userName: req.user!.name,
      text: parsed.data.text
    });

    await wsHub.broadcast(match.id, {
      type: "chat",
      matchId: match.id,
      message
    });

    res.status(201).json({ message });
  });

  // POST /api/matches/:id/ask { question } -> { answer, grounded, refused, source, citations }
  router.post("/:id/ask", optionalAuth, async (req: AuthenticatedRequest, res) => {
    const match = await repo.getMatch(String(req.params.id));
    if (!match) {
      res.status(404).json({ error: "Match not found." });
      return;
    }

    const parsed = askSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid question." });
      return;
    }

    const rlKey = req.user?.sub || req.ip || "anon";
    const rl = askLimiter.check(rlKey);
    if (!rl.allowed) {
      res.setHeader("Retry-After", String(rl.retryAfterSeconds));
      res.status(429).json({ error: "Too many questions right now. Please wait a moment." });
      return;
    }

    const loopBalls = await repo.getBallsForLoop(match.id, match.loopNumber);
    const scorecard = buildMatchScorecard(match, loopBalls);
    const snapshot = buildFactsSnapshot(match, scorecard, loopBalls);
    const result = await askTheMatch(parsed.data.question, snapshot);

    res.status(200).json(result);
  });

  // POST /api/matches/:id/simulate (ADMIN ONLY)
  router.post(
    "/:id/simulate",
    requireAuth,
    requireAdmin,
    async (req: AuthenticatedRequest, res) => {
      const matchId = String(req.params.id);
      const match = await repo.getMatch(matchId);
      if (!match) {
        res.status(404).json({ error: "Match not found." });
        return;
      }

      const parsed = simulateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid simulation payload." });
        return;
      }

      try {
        const result = await simulator.simulateOneBall(matchId, parsed.data);
        res.status(201).json(result);
      } catch (err) {
        console.error("[simulate] error:", err);
        res.status(500).json({ error: (err as Error).message || "Simulation failed." });
      }
    }
  );

  return router;
}
