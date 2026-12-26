import http from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import type { MatchRepository } from "../db/types.js";
import type { BallRecord } from "../types.js";
import type { PubSubBroker } from "./broker.js";

interface ClientSession {
  ws: WebSocket;
  matchId: string;
  state: "buffering" | "live";
  lastSentSeq: number;
  buffer: Array<Record<string, unknown>>;
  isAlive: boolean;
}

export function ballToWsMessage(ball: BallRecord): Record<string, unknown> {
  return {
    type: "ball",
    seq: ball.seq,
    matchId: ball.matchId,
    loopNumber: ball.loopNumber,
    ball,
    emittedAt: Date.now()
  };
}

/**
 * High-throughput WebSocket hub mounted at /ws?matchId=<id>&since=<seq>.
 *
 * Replay-before-live guarantee:
 * 1. On connect, register socket in `buffering` state.
 * 2. Read all balls with `seq > since` from DB in ascending order.
 * 3. Send missed balls while tracking `lastSentSeq`.
 * 4. Drain any live messages buffered during the DB query, deduplicating balls by `seq`.
 * 5. Switch socket to `live` mode for direct fan-out.
 */
export class WsHub {
  private wss: WebSocketServer;
  private rooms = new Map<string, Set<ClientSession>>();
  private heartbeatTimer: NodeJS.Timeout | null = null;

  constructor(
    server: http.Server,
    private readonly repo: MatchRepository,
    private readonly broker: PubSubBroker
  ) {
    this.wss = new WebSocketServer({
      server,
      path: "/ws",
      perMessageDeflate: false // Skip zlib overhead for faster sub-second 50+ client fan-out
    });

    this.broker.subscribe((envelope) => {
      this.dispatchLocal(envelope.matchId, envelope.payload);
    });

    this.wss.on("connection", (ws, req) => {
      void this.handleConnection(ws, req);
    });

    this.heartbeatTimer = setInterval(() => {
      for (const clients of this.rooms.values()) {
        for (const session of clients) {
          if (!session.isAlive) {
            clients.delete(session);
            session.ws.terminate();
            continue;
          }
          session.isAlive = false;
          try {
            session.ws.ping();
          } catch {
            clients.delete(session);
            session.ws.terminate();
          }
        }
      }
    }, 25000);
  }

  private async handleConnection(ws: WebSocket, req: http.IncomingMessage): Promise<void> {
    const reqUrl = new URL(req.url || "/ws", "http://localhost");
    const matchId = (reqUrl.searchParams.get("matchId") || "demo").trim();
    const rawSince = reqUrl.searchParams.get("since");
    const parsedSince = rawSince !== null ? Number(rawSince) : NaN;
    const hasSince = Number.isFinite(parsedSince) && parsedSince >= 0;
    const sinceSeq = hasSince ? Math.floor(parsedSince) : -1;

    const session: ClientSession = {
      ws,
      matchId,
      state: "buffering",
      lastSentSeq: hasSince ? sinceSeq : 0,
      buffer: [],
      isAlive: true
    };

    let room = this.rooms.get(matchId);
    if (!room) {
      room = new Set<ClientSession>();
      this.rooms.set(matchId, room);
    }
    room.add(session);

    ws.on("pong", () => {
      session.isAlive = true;
    });

    ws.on("close", () => {
      const r = this.rooms.get(matchId);
      if (r) {
        r.delete(session);
        if (r.size === 0) this.rooms.delete(matchId);
      }
    });

    ws.on("error", () => {
      const r = this.rooms.get(matchId);
      if (r) r.delete(session);
    });

    ws.on("message", (data) => {
      try {
        const msg = JSON.parse(String(data));
        if (msg?.type === "ping") {
          this.safeSend(session, JSON.stringify({ type: "pong", ts: Date.now() }));
        }
      } catch {
        // Ignore non-JSON client messages
      }
    });

    try {
      // Replay missed balls only when client specifies `since` (or send latest loop balls for initial sync)
      const match = await this.repo.getMatch(matchId);
      if (!match) {
        this.safeSend(
          session,
          JSON.stringify({ type: "error", error: `Match '${matchId}' not found.` })
        );
        ws.close(1008, "Match not found");
        return;
      }

      if (hasSince) {
        const missed = await this.repo.getBallsSince(matchId, sinceSeq);
        for (const ball of missed) {
          if (ws.readyState !== WebSocket.OPEN) return;
          this.safeSend(session, JSON.stringify(ballToWsMessage(ball)));
          if (ball.seq > session.lastSentSeq) {
            session.lastSentSeq = ball.seq;
          }
        }
      } else {
        // Even without `since`, track current seq so buffered live balls aren't dropped
        session.lastSentSeq = 0;
        const currentLoopBalls = await this.repo.getBallsForLoop(matchId, match.loopNumber);
        // Send a lightweight sync marker with current server seq
        this.safeSend(
          session,
          JSON.stringify({
            type: "sync",
            matchId,
            lastSeq: match.lastSeq,
            loopNumber: match.loopNumber,
            ballCount: currentLoopBalls.length
          })
        );
        session.lastSentSeq = match.lastSeq;
      }

      // Flush buffered live events in order, deduplicating balls already replayed
      const pending = session.buffer;
      session.buffer = [];
      for (const payload of pending) {
        if (ws.readyState !== WebSocket.OPEN) return;
        if (payload.type === "ball" && typeof payload.seq === "number") {
          if (payload.seq <= session.lastSentSeq) continue;
          session.lastSentSeq = payload.seq;
        }
        this.safeSend(session, JSON.stringify(payload));
      }

      session.state = "live";
    } catch (err) {
      console.error("[ws] replay error:", (err as Error).message);
      session.state = "live";
      session.buffer = [];
    }
  }

  private safeSend(session: ClientSession, serialized: string): void {
    if (session.ws.readyState !== WebSocket.OPEN) return;
    try {
      session.ws.send(serialized);
    } catch {
      // Never let a broken client stall fan-out to other connected clients
      const room = this.rooms.get(session.matchId);
      if (room) room.delete(session);
    }
  }

  private dispatchLocal(matchId: string, payload: Record<string, unknown>): void {
    const room = this.rooms.get(matchId);
    if (!room || room.size === 0) return;

    const serialized = JSON.stringify(payload);
    const isBall = payload.type === "ball" && typeof payload.seq === "number";
    const ballSeq = isBall ? (payload.seq as number) : 0;

    for (const session of room) {
      if (session.ws.readyState !== WebSocket.OPEN) {
        room.delete(session);
        continue;
      }
      if (session.state === "buffering") {
        session.buffer.push(payload);
        continue;
      }
      if (isBall) {
        if (ballSeq <= session.lastSentSeq) continue;
        session.lastSentSeq = ballSeq;
      }
      this.safeSend(session, serialized);
    }
  }

  async broadcast(matchId: string, payload: Record<string, unknown>): Promise<void> {
    await this.broker.publish(matchId, payload);
  }

  async broadcastBall(ball: BallRecord): Promise<void> {
    await this.broadcast(ball.matchId, ballToWsMessage(ball));
  }

  getClientCount(matchId?: string): number {
    if (matchId) return this.rooms.get(matchId)?.size || 0;
    let total = 0;
    for (const room of this.rooms.values()) {
      total += room.size;
    }
    return total;
  }

  async close(): Promise<void> {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    for (const room of this.rooms.values()) {
      for (const session of room) {
        session.ws.close(1001, "Server shutting down");
      }
      room.clear();
    }
    this.rooms.clear();
    await new Promise<void>((resolve) => this.wss.close(() => resolve()));
  }
}
