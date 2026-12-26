import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import type {
  Ball,
  ChatMessage,
  InningsSummary,
  LeaderboardEntry,
  MatchInfo,
  Scorecard
} from "../types";

export type ConnectionState = "connecting" | "live" | "reconnecting" | "offline";

const CACHE_KEY_PREFIX = "krikbuzz_cache_";

function saveCachedSnapshot(matchId: string, data: { match: MatchInfo; scorecard: Scorecard; balls: Ball[] }) {
  try {
    localStorage.setItem(`${CACHE_KEY_PREFIX}${matchId}`, JSON.stringify({ ...data, cachedAt: Date.now() }));
  } catch {
    // Ignore storage errors
  }
}

function loadCachedSnapshot(
  matchId: string
): { match: MatchInfo; scorecard: Scorecard; balls: Ball[]; cachedAt: number } | null {
  try {
    const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${matchId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export interface StreamState {
  match: MatchInfo | null;
  scorecard: Scorecard | null;
  balls: Ball[];
  chatMessages: ChatMessage[];
  leaderboard: LeaderboardEntry[];
  inningsSummaries: InningsSummary[];
  connectionState: ConnectionState;
  lastSeq: number;
  loading: boolean;
  error: string | null;
  isOfflineCache: boolean;
  lastScoredBanner: string | null;
  lastWicketAlert: { seq: number; text: string } | null;
  refreshSnapshot: () => Promise<void>;
}

export function useMatchStream(matchId: string, onWicket?: (ball: Ball) => void): StreamState {
  const [match, setMatch] = useState<MatchInfo | null>(null);
  const [scorecard, setScorecard] = useState<Scorecard | null>(null);
  const [balls, setBalls] = useState<Ball[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [inningsSummaries, setInningsSummaries] = useState<InningsSummary[]>([]);
  const [connectionState, setConnectionState] = useState<ConnectionState>("connecting");
  const [lastSeq, setLastSeq] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOfflineCache, setIsOfflineCache] = useState(false);
  const [lastScoredBanner, setLastScoredBanner] = useState<string | null>(null);
  const [lastWicketAlert, setLastWicketAlert] = useState<{ seq: number; text: string } | null>(null);

  const lastSeqRef = useRef<number>(0);
  const onWicketRef = useRef(onWicket);
  onWicketRef.current = onWicket;
  const refreshTimerRef = useRef<number | null>(null);

  const refreshSnapshot = useCallback(async () => {
    try {
      const [matchRes, chatRes, lbRes] = await Promise.all([
        api.getMatch(matchId),
        api.getChat(matchId),
        api.getLeaderboard(matchId)
      ]);
      setMatch(matchRes.match);
      setScorecard(matchRes.scorecard);
      setBalls(matchRes.recentBalls);
      setInningsSummaries(matchRes.match.inningsSummaries || []);
      setChatMessages(chatRes.messages);
      setLeaderboard(lbRes.leaderboard);
      const latestSeq = matchRes.match.lastSeq;
      if (latestSeq > lastSeqRef.current) {
        lastSeqRef.current = latestSeq;
        setLastSeq(latestSeq);
      }
      setIsOfflineCache(false);
      setError(null);
      saveCachedSnapshot(matchId, {
        match: matchRes.match,
        scorecard: matchRes.scorecard,
        balls: matchRes.recentBalls
      });
    } catch (err) {
      const cached = loadCachedSnapshot(matchId);
      if (cached) {
        setMatch(cached.match);
        setScorecard(cached.scorecard);
        setBalls(cached.balls);
        setInningsSummaries(cached.match.inningsSummaries || []);
        setIsOfflineCache(true);
        setConnectionState("offline");
        setError(null);
      } else {
        setError((err as Error).message || "Unable to connect to match server.");
      }
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  const scheduleScorecardRefresh = useCallback(() => {
    if (refreshTimerRef.current !== null) return;
    refreshTimerRef.current = window.setTimeout(() => {
      refreshTimerRef.current = null;
      api
        .getMatch(matchId)
        .then((res) => {
          setMatch(res.match);
          setScorecard(res.scorecard);
          setInningsSummaries(res.match.inningsSummaries || []);
          setBalls((prev) => {
            const bySeq = new Map<number, Ball>();
            for (const b of prev) bySeq.set(b.seq, b);
            for (const b of res.recentBalls) {
              const existing = bySeq.get(b.seq);
              if (!existing || (!existing.commentary && b.commentary)) {
                bySeq.set(b.seq, b);
              }
            }
            return Array.from(bySeq.values())
              .sort((a, b) => b.seq - a.seq)
              .slice(0, 40);
          });
          saveCachedSnapshot(matchId, {
            match: res.match,
            scorecard: res.scorecard,
            balls: res.recentBalls
          });
        })
        .catch(() => undefined);
    }, 120);
  }, [matchId]);

  useEffect(() => {
    // Reset per-match state cleanly when switching between Men's & Women's matches
    lastSeqRef.current = 0;
    setLastSeq(0);
    setLoading(true);
    setError(null);
    setLastWicketAlert(null);
    setLastScoredBanner(null);

    let active = true;
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let attempt = 0;

    const connect = () => {
      if (!active) return;
      if (!navigator.onLine) {
        setConnectionState("offline");
        return;
      }

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const sinceParam = lastSeqRef.current > 0 ? `&since=${lastSeqRef.current}` : "";
      const wsUrl = `${protocol}//${window.location.host}/ws?matchId=${encodeURIComponent(matchId)}${sinceParam}`;

      setConnectionState(attempt === 0 ? "connecting" : "reconnecting");
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        if (!active) return;
        attempt = 0;
        setConnectionState("live");
        setIsOfflineCache(false);
        setError(null);
      };

      ws.onmessage = (event) => {
        if (!active) return;
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(String(event.data));
        } catch {
          return;
        }

        if (msg.type === "ball" && msg.ball) {
          const incoming = msg.ball as Ball;
          if (incoming.seq > lastSeqRef.current) {
            lastSeqRef.current = incoming.seq;
            setLastSeq(incoming.seq);
          }

          setBalls((prev) => {
            if (prev.some((b) => b.seq === incoming.seq)) return prev;
            return [incoming, ...prev].sort((a, b) => b.seq - a.seq).slice(0, 40);
          });

          if (incoming.isWicket) {
            const text = `WICKET! ${incoming.dismissedBatter || incoming.batter} out (${(incoming.wicketType || "out").replace(/_/g, " ")}) — ${incoming.battingTeam} ${incoming.scoreAfter}/${incoming.wicketsAfter} (${incoming.oversDisplay})`;
            setLastWicketAlert({ seq: incoming.seq, text });
            onWicketRef.current?.(incoming);
          }

          scheduleScorecardRefresh();
          return;
        }

        if (msg.type === "commentary" && typeof msg.seq === "number" && typeof msg.commentary === "string") {
          const seq = msg.seq;
          const commentary = msg.commentary;
          const commentarySource = (msg.commentarySource as "ai" | "fallback") || "fallback";
          setBalls((prev) =>
            prev.map((b) => (b.seq === seq ? { ...b, commentary, commentarySource } : b))
          );
          return;
        }

        if (msg.type === "chat" && msg.message) {
          const chatMsg = msg.message as ChatMessage;
          setChatMessages((prev) => {
            if (prev.some((m) => m.id === chatMsg.id)) return prev;
            return [...prev, chatMsg].slice(-80);
          });
          return;
        }

        if (msg.type === "leaderboard" && Array.isArray(msg.leaderboard)) {
          setLeaderboard(msg.leaderboard as LeaderboardEntry[]);
          const scored = msg.scoredOver as
            | { innings: number; over: number; actualRuns: number; actualBucket: string }
            | undefined;
          if (scored) {
            setLastScoredBanner(
              `Inn ${scored.innings} Over ${scored.over} settled: ${scored.actualRuns} runs (${scored.actualBucket})`
            );
            window.setTimeout(() => setLastScoredBanner(null), 6000);
          }
          return;
        }

        if (msg.type === "innings_summary" && msg.summary) {
          const summary = msg.summary as InningsSummary;
          setInningsSummaries((prev) => {
            const filtered = prev.filter((s) => s.innings !== summary.innings);
            return [...filtered, summary].sort((a, b) => a.innings - b.innings);
          });
          return;
        }

        if (msg.type === "match_status" || msg.type === "match_reset") {
          if (msg.type === "match_reset") {
            setInningsSummaries([]);
          }
          scheduleScorecardRefresh();
        }
      };

      ws.onclose = () => {
        if (!active) return;
        attempt += 1;
        setConnectionState(navigator.onLine ? "reconnecting" : "offline");
        const delay = Math.min(8000, 600 * Math.pow(1.5, Math.min(attempt, 6)));
        reconnectTimer = window.setTimeout(connect, delay);
      };

      ws.onerror = () => {
        ws?.close();
      };
    };

    const handleOnline = () => {
      setConnectionState("reconnecting");
      void refreshSnapshot().then(() => {
        ws?.close();
        connect();
      });
    };

    const handleOffline = () => {
      setConnectionState("offline");
      setIsOfflineCache(true);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    void refreshSnapshot().then(() => connect());

    return () => {
      active = false;
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (reconnectTimer !== null) clearTimeout(reconnectTimer);
      if (refreshTimerRef.current !== null) clearTimeout(refreshTimerRef.current);
      ws?.close();
    };
  }, [matchId, refreshSnapshot, scheduleScorecardRefresh]);

  return {
    match,
    scorecard,
    balls,
    chatMessages,
    leaderboard,
    inningsSummaries,
    connectionState,
    lastSeq,
    loading,
    error,
    isOfflineCache,
    lastScoredBanner,
    lastWicketAlert,
    refreshSnapshot
  };
}
