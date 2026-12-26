import crypto from "node:crypto";
import { generateBallCommentary } from "../ai/commentary.js";
import { generateInningsSummary } from "../ai/inningsSummary.js";
import { config } from "../config.js";
import type { MatchRepository } from "../db/types.js";
import type { WsHub } from "../realtime/wsHub.js";
import type {
  BallOverrideInput,
  BallRecord,
  ExtraType,
  HistoryInningsSummary,
  MatchHistoryRecord,
  MatchScorecard
} from "../types.js";
import { getOverRuns, scorePredictionBucket } from "./predictionEngine.js";
import {
  buildMatchScorecard,
  calcRunRate,
  formatOvers,
  isLegalDelivery
} from "./scorecardEngine.js";
import {
  INTERNATIONAL_FIXTURES,
  generateMatchContext,
  getFixtureById
} from "./teams.js";

const WICKET_TYPES = ["caught", "bowled", "lbw", "caught_and_bowled", "stumped", "run_out"] as const;

interface RawOutcome {
  runsOffBat: number;
  extraRuns: number;
  extraType: ExtraType;
  isWicket: boolean;
  wicketType: string | null;
}

function generateRandomOutcome(
  overNumber: number,
  oversPerInnings: number,
  isChase: boolean,
  reqRate: number | null
): RawOutcome {
  const isDeath = overNumber >= Math.max(2, oversPerInnings - 1);
  const desperate = isChase && reqRate !== null && reqRate > 12;
  const r = Math.random();

  // ~7% extras
  if (r < 0.035) {
    return { runsOffBat: 0, extraRuns: 1, extraType: "wide", isWicket: false, wicketType: null };
  }
  if (r < 0.055) {
    const offBat = Math.random() < 0.35 ? 4 : Math.random() < 0.5 ? 1 : 0;
    return { runsOffBat: offBat, extraRuns: 1, extraType: "no_ball", isWicket: false, wicketType: null };
  }
  if (r < 0.07) {
    return {
      runsOffBat: 0,
      extraRuns: 1,
      extraType: Math.random() < 0.5 ? "bye" : "leg_bye",
      isWicket: false,
      wicketType: null
    };
  }

  // Wicket chance slightly higher in death / desperate chase
  const wicketProb = desperate ? 0.14 : isDeath ? 0.11 : 0.075;
  if (r < 0.07 + wicketProb) {
    const wicketType = WICKET_TYPES[Math.floor(Math.random() * WICKET_TYPES.length)];
    return { runsOffBat: 0, extraRuns: 0, extraType: null, isWicket: true, wicketType };
  }

  // Scoring distribution
  const s = Math.random();
  if (isDeath || desperate) {
    if (s < 0.18) return { runsOffBat: 0, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
    if (s < 0.42) return { runsOffBat: 1, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
    if (s < 0.58) return { runsOffBat: 2, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
    if (s < 0.62) return { runsOffBat: 3, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
    if (s < 0.84) return { runsOffBat: 4, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
    return { runsOffBat: 6, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
  }

  if (s < 0.28) return { runsOffBat: 0, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
  if (s < 0.62) return { runsOffBat: 1, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
  if (s < 0.74) return { runsOffBat: 2, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
  if (s < 0.76) return { runsOffBat: 3, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
  if (s < 0.92) return { runsOffBat: 4, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
  return { runsOffBat: 6, extraRuns: 0, extraType: null, isWicket: false, wicketType: null };
}

function buildOutcomeFromOverride(override: BallOverrideInput): RawOutcome {
  const extraType: ExtraType = override.extra ?? null;
  const rawRuns = Math.max(0, Math.min(6, Math.floor(override.runs ?? 0)));
  const isWicket = Boolean(override.wicket);

  if (extraType === "wide") {
    return {
      runsOffBat: 0,
      extraRuns: Math.max(1, override.extraRuns ?? (1 + rawRuns)),
      extraType: "wide",
      isWicket: false,
      wicketType: null
    };
  }
  if (extraType === "no_ball") {
    return {
      runsOffBat: rawRuns,
      extraRuns: Math.max(1, override.extraRuns ?? 1),
      extraType: "no_ball",
      isWicket: isWicket && override.wicketType === "run_out",
      wicketType: isWicket && override.wicketType === "run_out" ? "run_out" : null
    };
  }
  if (extraType === "bye" || extraType === "leg_bye") {
    return {
      runsOffBat: 0,
      extraRuns: Math.max(1, override.extraRuns ?? (rawRuns || 1)),
      extraType,
      isWicket: isWicket && override.wicketType === "run_out",
      wicketType: isWicket && override.wicketType === "run_out" ? "run_out" : null
    };
  }

  return {
    runsOffBat: isWicket ? 0 : rawRuns,
    extraRuns: 0,
    extraType: null,
    isWicket,
    wicketType: isWicket ? override.wicketType || "caught" : null
  };
}

export interface SimulateBallResult {
  ball: BallRecord;
  scorecard: MatchScorecard;
}

export class BallSimulator {
  private timers = new Map<string, NodeJS.Timeout>();
  private transitionTimers = new Map<string, NodeJS.Timeout>();
  private locks = new Map<string, Promise<unknown>>();
  private stopped = false;

  constructor(
    private readonly repo: MatchRepository,
    private readonly wsHub: WsHub
  ) {}

  private withLock<T>(matchId: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.locks.get(matchId) || Promise.resolve();
    const next = prev.then(fn, fn);
    this.locks.set(
      matchId,
      next.catch(() => undefined)
    );
    return next;
  }

  startDemoLoop(): void {
    if (!config.enableSimulator || this.timers.size > 0) return;
    this.stopped = false;
    console.log(
      `[simulator] Starting ${INTERNATIONAL_FIXTURES.length} live international fixtures (demo=${config.ballIntervalMs}ms, overs=${config.oversPerInnings})`
    );
    INTERNATIONAL_FIXTURES.forEach((fixture, idx) => {
      const intervalMs = fixture.id === "demo" ? config.ballIntervalMs : Math.max(4800, config.ballIntervalMs + 2500);
      // Stagger secondary matches slightly so ticks spread evenly across event loop
      const kickOff = setTimeout(() => {
        if (this.stopped) return;
        const handle = setInterval(() => {
          if (this.stopped) return;
          void this.tickMatch(fixture.id).catch((err) => {
            console.error(`[simulator:${fixture.id}] tick error:`, (err as Error).message);
          });
        }, intervalMs);
        this.timers.set(fixture.id, handle);
      }, idx * 700);
      this.transitionTimers.set(`init-${fixture.id}`, kickOff);
    });
  }

  stop(): void {
    this.stopped = true;
    for (const handle of this.timers.values()) {
      clearInterval(handle);
    }
    this.timers.clear();
    for (const handle of this.transitionTimers.values()) {
      clearTimeout(handle);
    }
    this.transitionTimers.clear();
  }

  private async tickMatch(matchId: string): Promise<void> {
    const match = await this.repo.getMatch(matchId);
    if (!match) return;
    // Wait during toss, team_declaration, innings_break, or completed showcase
    if (match.status !== "live") return;
    await this.simulateOneBall(matchId);
  }

  private scheduleTransition(
    matchId: string,
    delayMs: number,
    action: "start_innings_2" | "reset_to_toss" | "show_declaration" | "go_live"
  ): void {
    if (this.stopped) return;
    const prev = this.transitionTimers.get(matchId);
    if (prev) clearTimeout(prev);

    const timer = setTimeout(() => {
      if (this.stopped) return;
      void this.withLock(matchId, async () => {
        const match = await this.repo.getMatch(matchId);
        if (!match) return;

        if (action === "start_innings_2" && match.status === "innings_break") {
          const updated = await this.repo.updateMatchState(matchId, {
            status: "live",
            currentInnings: 2
          });
          await this.wsHub.broadcast(matchId, {
            type: "match_status",
            matchId,
            status: updated.status,
            currentInnings: updated.currentInnings,
            loopNumber: updated.loopNumber
          });
        } else if (action === "reset_to_toss" && match.status === "completed") {
          const nextLoop = match.loopNumber + 1;
          const fixture = getFixtureById(matchId);
          const freshContext = generateMatchContext(fixture);
          const updated = await this.repo.updateMatchState(matchId, {
            status: "toss",
            loopNumber: nextLoop,
            currentInnings: 1,
            inningsSummaries: [],
            context: freshContext
          });
          await this.repo.pruneOldLoops(matchId, Math.max(1, nextLoop - 1));
          await this.wsHub.broadcast(matchId, {
            type: "match_reset",
            matchId,
            status: "toss",
            loopNumber: updated.loopNumber,
            lastSeq: updated.lastSeq,
            context: freshContext
          });
          this.scheduleTransition(matchId, 4500, "show_declaration");
        } else if (action === "show_declaration" && match.status === "toss") {
          const updated = await this.repo.updateMatchState(matchId, {
            status: "team_declaration"
          });
          await this.wsHub.broadcast(matchId, {
            type: "match_status",
            matchId,
            status: updated.status,
            currentInnings: 1,
            loopNumber: updated.loopNumber,
            context: updated.context
          });
          this.scheduleTransition(matchId, 5500, "go_live");
        } else if (action === "go_live" && match.status === "team_declaration") {
          const updated = await this.repo.updateMatchState(matchId, {
            status: "live",
            currentInnings: 1
          });
          await this.wsHub.broadcast(matchId, {
            type: "match_status",
            matchId,
            status: updated.status,
            currentInnings: 1,
            loopNumber: updated.loopNumber
          });
        }
      }).catch((err) => console.error(`[simulator:${matchId}] transition error:`, (err as Error).message));
    }, delayMs);

    this.transitionTimers.set(matchId, timer);
  }

  private async settleOverPredictions(
    matchId: string,
    loopNumber: number,
    innings: number,
    over: number,
    loopBalls: BallRecord[]
  ): Promise<void> {
    const pending = await this.repo.getPendingPredictionsForOver(matchId, loopNumber, innings, over);
    if (pending.length === 0) return;

    const actualRuns = getOverRuns(loopBalls, innings, over);
    let actualBucket: "0-5" | "6-10" | "11+" = "0-5";

    for (const pred of pending) {
      const scored = scorePredictionBucket(pred.bucket, actualRuns);
      actualBucket = scored.actualBucket;
      await this.repo.scorePrediction(pred.id, actualRuns, scored.actualBucket, scored.points);
    }

    const leaderboard = await this.repo.getLeaderboard(matchId);
    await this.wsHub.broadcast(matchId, {
      type: "leaderboard",
      matchId,
      scoredOver: {
        innings,
        over,
        actualRuns,
        actualBucket,
        settledCount: pending.length
      },
      leaderboard
    });
  }

  async simulateOneBall(
    matchId: string,
    override?: BallOverrideInput
  ): Promise<SimulateBallResult> {
    return this.withLock(matchId, async () => {
      let match = await this.repo.getMatch(matchId);
      if (!match) {
        throw new Error(`Match '${matchId}' not found.`);
      }

      // If admin triggers /simulate during pre-match/break/completed, advance immediately!
      if (match.status === "toss" || match.status === "team_declaration") {
        const pending = this.transitionTimers.get(matchId);
        if (pending) clearTimeout(pending);
        match = await this.repo.updateMatchState(matchId, {
          status: "live",
          currentInnings: 1
        });
      } else if (match.status === "innings_break") {
        const pending = this.transitionTimers.get(matchId);
        if (pending) clearTimeout(pending);
        match = await this.repo.updateMatchState(matchId, {
          status: "live",
          currentInnings: 2
        });
      } else if (match.status === "completed") {
        const pending = this.transitionTimers.get(matchId);
        if (pending) clearTimeout(pending);
        const nextLoop = match.loopNumber + 1;
        const freshContext = generateMatchContext(getFixtureById(matchId));
        match = await this.repo.updateMatchState(matchId, {
          status: "live",
          loopNumber: nextLoop,
          currentInnings: 1,
          inningsSummaries: [],
          context: freshContext
        });
        await this.repo.pruneOldLoops(matchId, Math.max(1, nextLoop - 1));
        await this.wsHub.broadcast(matchId, {
          type: "match_reset",
          matchId,
          status: "live",
          loopNumber: match.loopNumber,
          lastSeq: match.lastSeq,
          context: freshContext
        });
      }

      const loopBalls = await this.repo.getBallsForLoop(matchId, match.loopNumber);
      const preScorecard = buildMatchScorecard(match, loopBalls);
      const activeInn = preScorecard.activeInnings;

      const overNumber = Math.min(
        match.oversPerInnings,
        Math.floor(activeInn.legalBalls / 6) + 1
      );

      const outcome =
        override && (override.runs !== undefined || override.wicket !== undefined || override.extra !== undefined)
          ? buildOutcomeFromOverride(override)
          : generateRandomOutcome(
              overNumber,
              match.oversPerInnings,
              match.currentInnings === 2,
              preScorecard.requiredRunRate
            );

      const isLegal = isLegalDelivery(outcome.extraType);
      const totalRuns = outcome.runsOffBat + outcome.extraRuns;
      const legalBallsAfter = activeInn.legalBalls + (isLegal ? 1 : 0);
      const scoreAfter = activeInn.runs + totalRuns;
      const wicketsAfter = activeInn.wickets + (outcome.isWicket ? 1 : 0);
      const ballInOver = isLegal ? ((activeInn.legalBalls % 6) + 1) : ((activeInn.legalBalls % 6) + 1);
      const seq = match.lastSeq + 1;

      const dismissedBatter = outcome.isWicket
        ? outcome.wicketType === "run_out" && Math.random() < 0.3
          ? activeInn.currentNonStriker
          : activeInn.currentStriker
        : null;

      const ball: BallRecord = {
        id: `ball-${crypto.randomBytes(6).toString("hex")}`,
        matchId,
        loopNumber: match.loopNumber,
        seq,
        innings: match.currentInnings,
        over: overNumber,
        ballInOver,
        isLegal,
        battingTeam: activeInn.battingTeam,
        bowlingTeam: activeInn.bowlingTeam,
        batter: activeInn.currentStriker,
        nonStriker: activeInn.currentNonStriker,
        bowler: activeInn.currentBowler,
        runsOffBat: outcome.runsOffBat,
        extraRuns: outcome.extraRuns,
        extraType: outcome.extraType,
        totalRuns,
        isWicket: outcome.isWicket,
        wicketType: outcome.wicketType,
        dismissedBatter,
        scoreAfter,
        wicketsAfter,
        legalBallsAfter,
        oversDisplay: formatOvers(legalBallsAfter),
        runRate: calcRunRate(scoreAfter, legalBallsAfter),
        commentary: null,
        commentarySource: null,
        createdAt: new Date().toISOString()
      };

      // 1. Persist ball atomically with strictly increasing seq
      await this.repo.insertBall(ball);
      match = { ...match, lastSeq: seq };

      // 2. IMMEDIATELY fan out ball over WebSocket (never wait for AI commentary!)
      await this.wsHub.broadcastBall(ball);

      // 3. Fire non-blocking async AI commentary generation (M6a)
      void generateBallCommentary(ball)
        .then(async ({ commentary, source }) => {
          await this.repo.updateBallCommentary(matchId, ball.seq, commentary, source);
          await this.wsHub.broadcast(matchId, {
            type: "commentary",
            matchId,
            seq: ball.seq,
            commentary,
            commentarySource: source
          });
        })
        .catch((err) => {
          console.warn("[commentary] async error:", (err as Error).message);
        });

      const updatedLoopBalls = [...loopBalls, ball];
      const postScorecard = buildMatchScorecard(match, updatedLoopBalls);

      const overCompleted = isLegal && legalBallsAfter % 6 === 0;
      const inningsEnded =
        postScorecard.activeInnings.completed ||
        Boolean(match.currentInnings === 2 && postScorecard.resultText);

      // 4. Score predictions when over completes or innings ends early
      if (overCompleted || inningsEnded) {
        await this.settleOverPredictions(
          matchId,
          match.loopNumber,
          ball.innings,
          ball.over,
          updatedLoopBalls
        );
      }

      // 5. Handle innings break or match completion + G2 AI innings summary
      if (inningsEnded) {
        const finishedInnings = postScorecard.activeInnings;
        if (match.currentInnings === 1) {
          match = await this.repo.updateMatchState(matchId, { status: "innings_break" });
          await this.wsHub.broadcast(matchId, {
            type: "match_status",
            matchId,
            status: "innings_break",
            currentInnings: 1,
            target: finishedInnings.runs + 1,
            loopNumber: match.loopNumber
          });
          this.scheduleTransition(matchId, config.inningsBreakMs, "start_innings_2");
        } else {
          match = await this.repo.updateMatchState(matchId, { status: "completed" });

          // Permanently record this completed match into match_history
          const inn1 = postScorecard.innings1;
          const inn2 = postScorecard.innings2;
          const teamAShort = match.teamAShort;
          const teamBShort = match.teamBShort;
          const shortFor = (teamName: string) =>
            teamName === match!.teamA ? teamAShort : teamBShort;

          const allBatters = [...inn1.batters, ...(inn2?.batters || [])];
          const topBatter = [...allBatters].sort((a, b) => b.runs - a.runs || a.balls - b.balls)[0];
          const allBowlers = [...inn1.bowlers, ...(inn2?.bowlers || [])];
          const topBowler = [...allBowlers].sort((a, b) => b.wickets - a.wickets || a.runs - b.runs)[0];

          const pomName = topBatter
            ? topBatter.name
            : topBowler
              ? topBowler.name
              : match.teamA;
          const pomShort = topBatter ? shortFor(topBatter.team) : topBowler ? shortFor(topBowler.team) : teamAShort;

          let winnerShort: string | null = null;
          if (postScorecard.resultText?.startsWith(match.teamA)) winnerShort = teamAShort;
          else if (postScorecard.resultText?.startsWith(match.teamB)) winnerShort = teamBShort;

          const toHistoryInn = (inn: typeof inn1): HistoryInningsSummary => ({
            team: inn.battingTeam,
            short: shortFor(inn.battingTeam),
            runs: inn.runs,
            wickets: inn.wickets,
            overs: inn.overs,
            topBatters: [...inn.batters]
              .sort((a, b) => b.runs - a.runs || a.balls - b.balls)
              .slice(0, 4)
              .map((b) => ({ name: b.name, runs: b.runs, balls: b.balls, fours: b.fours, sixes: b.sixes })),
            topBowlers: [...inn.bowlers]
              .filter((b) => b.legalBalls > 0)
              .sort((a, b) => b.wickets - a.wickets || a.runs - b.runs)
              .slice(0, 3)
              .map((b) => ({ name: b.name, overs: b.overs, runs: b.runs, wickets: b.wickets }))
          });

          const historyRecord: MatchHistoryRecord = {
            id: `live-${match.id}-loop-${match.loopNumber}`,
            matchId: match.id,
            loopNumber: match.loopNumber,
            title: match.title,
            shortTitle: match.shortTitle,
            seriesLabel: match.context?.seriesLabel || `${match.format.toUpperCase()} Live`,
            format: match.format,
            category: match.category,
            venue: match.venue,
            teamA: match.teamA,
            teamAShort: match.teamAShort,
            teamB: match.teamB,
            teamBShort: match.teamBShort,
            tossSummary: match.context?.toss.summary || "",
            resultText: postScorecard.resultText || "Match completed",
            winnerShort,
            playerOfMatch: pomName,
            playerOfMatchShort: pomShort,
            attendance: postScorecard.attendance?.attendance ?? 0,
            capacity: postScorecard.attendance?.capacity ?? 0,
            weatherSummary: match.context?.weather
              ? `${match.context.weather.condition} · ${match.context.weather.tempC}°C`
              : "",
            innings1: toHistoryInn(inn1),
            innings2: inn2 ? toHistoryInn(inn2) : null,
            highlights: [
              topBatter
                ? `${topBatter.name} led the scoring with ${topBatter.runs} off ${topBatter.balls} balls.`
                : `${inn1.battingTeam} posted ${inn1.runs}/${inn1.wickets}.`,
              topBowler
                ? `${topBowler.name} topped the bowling chart with ${topBowler.wickets}/${topBowler.runs} in ${topBowler.overs} overs.`
                : `Tight bowling contest throughout both innings.`,
              postScorecard.resultText || "Thrilling finish recorded live."
            ],
            source: "live_recorded",
            playedAt: new Date().toISOString()
          };

          await this.repo.insertMatchHistory(historyRecord);
          await this.wsHub.broadcast(matchId, {
            type: "match_recorded",
            matchId,
            record: historyRecord
          });

          await this.wsHub.broadcast(matchId, {
            type: "match_status",
            matchId,
            status: "completed",
            currentInnings: 2,
            resultText: postScorecard.resultText,
            loopNumber: match.loopNumber
          });
          this.scheduleTransition(matchId, config.matchResetMs, "reset_to_toss");
        }

        // G2: Async AI innings summary with 3 highlights
        const matchSnapshotLoop = match.loopNumber;
        void generateInningsSummary(finishedInnings)
          .then(async (summary) => {
            const latest = await this.repo.getMatch(matchId);
            if (!latest || latest.loopNumber !== matchSnapshotLoop) return;
            const filtered = latest.inningsSummaries.filter((s) => s.innings !== summary.innings);
            const nextSummaries = [...filtered, summary].sort((a, b) => a.innings - b.innings);
            await this.repo.updateMatchState(matchId, { inningsSummaries: nextSummaries });
            await this.wsHub.broadcast(matchId, {
              type: "innings_summary",
              matchId,
              summary
            });
          })
          .catch((err) => {
            console.warn("[summary] async error:", (err as Error).message);
          });
      }

      return {
        ball,
        scorecard: buildMatchScorecard(match, updatedLoopBalls)
      };
    });
  }
}
