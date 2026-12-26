import assert from "node:assert/strict";
import WebSocket from "ws";

/**
 * Evaluator-grade WebSocket load & reconnect replay test (M3):
 * 1. Connects 50 concurrent WebSocket clients to `/ws?matchId=demo`.
 * 2. Waits for 3 live balls (or triggers them via admin `/simulate` when running locally).
 * 3. Asserts EVERY client receives EVERY ball within 1000ms and logs p50/p95/p99/max latency.
 * 4. Disconnects 10 clients, emits 3 more balls, reconnects them with `since=<lastSeq>`.
 * 5. Asserts ZERO missed balls, ZERO duplicates, and strictly increasing `seq` order!
 */

const CLIENT_COUNT = 50;
const RECONNECT_COUNT = 10;

async function openClient(wsUrl: string): Promise<{
  ws: WebSocket;
  received: Array<{ seq: number; receivedAt: number; emittedAt?: number }>;
}> {
  const ws = new WebSocket(wsUrl);
  const received: Array<{ seq: number; receivedAt: number; emittedAt?: number }> = [];

  ws.on("message", (data) => {
    try {
      const msg = JSON.parse(String(data));
      if (msg.type === "ball" && typeof msg.seq === "number") {
        received.push({
          seq: msg.seq,
          receivedAt: Date.now(),
          emittedAt: typeof msg.emittedAt === "number" ? msg.emittedAt : undefined
        });
      }
    } catch {
      // ignore
    }
  });

  await new Promise<void>((resolve, reject) => {
    ws.once("open", resolve);
    ws.once("error", reject);
  });

  return { ws, received };
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

async function main() {
  const externalUrl = process.env.BASE_URL || process.argv[2];
  let closeLocal: (() => Promise<void>) | null = null;
  let baseUrl = externalUrl ? externalUrl.replace(/\/$/, "") : "";
  let adminToken = "";

  if (!baseUrl) {
    process.env.SQLITE_PATH = ":memory:";
    process.env.ENABLE_SIMULATOR = "false";
    process.env.GEMINI_API_KEY = "";
    const { createApp } = await import("../../server/src/app.js");
    const instance = await createApp();
    await new Promise<void>((resolve) => instance.server.listen(0, "127.0.0.1", resolve));
    const addr = instance.server.address() as { port: number };
    baseUrl = `http://127.0.0.1:${addr.port}`;
    closeLocal = () => instance.close();

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL || "admin@krikbuzz.live",
        password: process.env.ADMIN_PASSWORD || "Admin@Krikbuzz2026"
      })
    });
    const loginData = (await loginRes.json()) as { token: string };
    adminToken = loginData.token;
  }

  const wsBase = baseUrl.replace(/^http/, "ws");
  console.log(`\nConnecting ${CLIENT_COUNT} concurrent WebSocket clients to ${wsBase}/ws?matchId=demo ...`);

  const clients = await Promise.all(
    Array.from({ length: CLIENT_COUNT }, () => openClient(`${wsBase}/ws?matchId=demo`))
  );

  // Give clients a moment to complete initial sync handshake
  await new Promise((r) => setTimeout(r, 250));

  const triggerBall = async (): Promise<number | null> => {
    if (!adminToken) return null;
    const res = await fetch(`${baseUrl}/api/matches/demo/simulate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({})
    });
    const data = (await res.json()) as { ball: { seq: number } };
    return data.ball.seq;
  };

  try {
    const startSeqs: number[] = [];
    const latencies: number[] = [];

    // Phase 1: Broadcast 3 balls to all 50 clients
    const ballCountPhase1 = 3;
    if (adminToken) {
      for (let i = 0; i < ballCountPhase1; i++) {
        const sentAt = Date.now();
        const seq = await triggerBall();
        if (seq !== null) startSeqs.push(seq);
        await new Promise((r) => setTimeout(r, 200));
        for (const c of clients) {
          const hit = c.received.find((m) => m.seq === seq);
          assert.ok(hit, `Client missed ball seq=${seq}`);
          latencies.push(hit.receivedAt - (hit.emittedAt ?? sentAt));
        }
      }
    } else {
      // External live server: wait passively for 3 balls from the always-live simulator
      const deadline = Date.now() + 18000;
      while (Date.now() < deadline) {
        const minCount = Math.min(...clients.map((c) => c.received.length));
        if (minCount >= ballCountPhase1) break;
        await new Promise((r) => setTimeout(r, 200));
      }
      for (const c of clients) {
        assert.ok(c.received.length >= ballCountPhase1, `Client only received ${c.received.length} balls`);
        for (const m of c.received.slice(0, ballCountPhase1)) {
          if (m.emittedAt) latencies.push(Math.max(0, m.receivedAt - m.emittedAt));
        }
      }
      startSeqs.push(...clients[0].received.slice(0, ballCountPhase1).map((m) => m.seq));
    }

    latencies.sort((a, b) => a - b);
    const maxLat = latencies[latencies.length - 1] ?? 0;
    console.log(
      `✔ 50-client fan-out (${ballCountPhase1} balls): p50=${percentile(latencies, 50)}ms, p95=${percentile(latencies, 95)}ms, p99=${percentile(latencies, 99)}ms, max=${maxLat}ms`
    );
    assert.ok(maxLat < 1000, `Max latency ${maxLat}ms exceeded 1000ms SLA!`);

    // Phase 2: Disconnect 10 clients, emit 3 balls, reconnect with since=<lastSeq>
    const lastKnownSeq = Math.max(...startSeqs);
    const dropped = clients.slice(0, RECONNECT_COUNT);
    for (const d of dropped) d.ws.close();
    await new Promise((r) => setTimeout(r, 150));

    const missedSeqs: number[] = [];
    if (adminToken) {
      for (let i = 0; i < 3; i++) {
        const seq = await triggerBall();
        if (seq !== null) missedSeqs.push(seq);
      }
    } else {
      const survivor = clients[CLIENT_COUNT - 1];
      const before = survivor.received.length;
      const deadline = Date.now() + 18000;
      while (Date.now() < deadline && survivor.received.length < before + 3) {
        await new Promise((r) => setTimeout(r, 200));
      }
      missedSeqs.push(
        ...survivor.received
          .map((m) => m.seq)
          .filter((s) => s > lastKnownSeq)
          .slice(0, 3)
      );
    }

    const reconnected = await Promise.all(
      Array.from({ length: RECONNECT_COUNT }, () =>
        openClient(`${wsBase}/ws?matchId=demo&since=${lastKnownSeq}`)
      )
    );
    await new Promise((r) => setTimeout(r, 400));

    for (const rc of reconnected) {
      const seqs = rc.received.map((m) => m.seq);
      // Strictly increasing & no duplicates
      for (let i = 1; i < seqs.length; i++) {
        assert.ok(seqs[i] > seqs[i - 1], `Out-of-order or duplicate seq: ${seqs.join(",")}`);
      }
      // Every missed ball must be present
      for (const ms of missedSeqs) {
        assert.ok(seqs.includes(ms), `Reconnected client missed seq=${ms} (got ${seqs.join(",")})`);
      }
    }

    console.log(
      `✔ Reconnect replay: ${RECONNECT_COUNT} clients reconnected with since=${lastKnownSeq}, received all missed balls [${missedSeqs.join(", ")}] in strict order with 0 duplicates!`
    );

    for (const c of [...clients.slice(RECONNECT_COUNT), ...reconnected]) {
      c.ws.close();
    }

    console.log("\n✅ 50-CLIENT LOAD & RECONNECT REPLAY TEST PASSED!\n");
  } finally {
    if (closeLocal) await closeLocal();
  }
}

main().catch((err) => {
  console.error("\n❌ LOAD TEST FAILED:", err);
  process.exit(1);
});
