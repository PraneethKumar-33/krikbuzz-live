import assert from "node:assert/strict";
import WebSocket from "ws";

/**
 * Full contract test suite covering EVERY required endpoint and behavior.
 * Usage:
 *   - Spawns an isolated in-memory server when no BASE_URL is given.
 *   - Or tests a running local/live deployment: `BASE_URL=https://... tsx tests/contract/apiContract.ts`
 */

async function startIsolatedServer() {
  process.env.SQLITE_PATH = ":memory:";
  process.env.ENABLE_SIMULATOR = "false";
  process.env.OVERS_PER_INNINGS = "4";
  process.env.GEMINI_API_KEY = "";
  const { createApp } = await import("../../server/src/app.js");
  const instance = await createApp();
  await new Promise<void>((resolve) => instance.server.listen(0, "127.0.0.1", resolve));
  const addr = instance.server.address() as { port: number };
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    wsBaseUrl: `ws://127.0.0.1:${addr.port}`,
    close: () => instance.close()
  };
}

async function req(url: string, opts: RequestInit = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) }
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

async function main() {
  const externalUrl = process.env.BASE_URL || process.argv[2];
  const isolated = externalUrl ? null : await startIsolatedServer();
  const baseUrl = (externalUrl || isolated!.baseUrl).replace(/\/$/, "");
  const wsBaseUrl = baseUrl.replace(/^http/, "ws");
  const adminEmail = process.env.ADMIN_EMAIL || "admin@krikbuzz.live";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@Krikbuzz2026";

  console.log(`\nRunning Krikbuzz Live contract suite against ${baseUrl}\n`);

  try {
    // 1. Health
    const health = await req(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    assert.equal(health.body.status, "ok");
    console.log("✔ GET /api/health -> { status: 'ok' }");

    // 2. Auth signup + server-side role enforcement
    const randEmail = `contract-${Date.now()}@test.local`;
    const signup = await req(`${baseUrl}/api/auth/signup`, {
      method: "POST",
      body: JSON.stringify({
        email: randEmail,
        password: "StrongPassword123",
        name: "Contract Fan",
        role: "admin" // Attempt privilege escalation — MUST be ignored!
      })
    });
    assert.equal(signup.status, 201);
    assert.ok(signup.body.token);
    assert.equal(signup.body.user.role, "fan");
    const fanToken: string = signup.body.token;
    console.log("✔ POST /api/auth/signup -> returns token, enforces role='fan'");

    // 3. Login
    const fanLogin = await req(`${baseUrl}/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email: randEmail, password: "StrongPassword123" })
    });
    assert.equal(fanLogin.status, 200);
    assert.ok(fanLogin.body.token);
    console.log("✔ POST /api/auth/login -> returns Bearer token");

    const adminLogin = await req(`${baseUrl}/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email: adminEmail, password: adminPassword })
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.body.user.role, "admin");
    const adminToken: string = adminLogin.body.token;
    console.log("✔ Admin login verified (role='admin')");

    // 4. RBAC on /simulate
    const unauthSim = await req(`${baseUrl}/api/matches/demo/simulate`, { method: "POST" });
    assert.equal(unauthSim.status, 401);
    const fanSim = await req(`${baseUrl}/api/matches/demo/simulate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${fanToken}` }
    });
    assert.equal(fanSim.status, 403);
    console.log("✔ POST /api/matches/demo/simulate blocks unauth (401) and fan (403)");

    // 5. Admin simulate balls + GET /matches + GET /balls?since=
    const b1 = await req(`${baseUrl}/api/matches/demo/simulate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ runs: 4 })
    });
    assert.equal(b1.status, 201);
    const seq1: number = b1.body.ball.seq;

    const b2 = await req(`${baseUrl}/api/matches/demo/simulate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ runs: 6 })
    });
    assert.equal(b2.status, 201);
    assert.equal(b2.body.ball.seq, seq1 + 1);

    const matches = await req(`${baseUrl}/api/matches`);
    assert.equal(matches.status, 200);
    assert.ok(matches.body.matches.some((m: { id: string }) => m.id === "demo"));

    const sinceRes = await req(`${baseUrl}/api/matches/demo/balls?since=${seq1}`);
    assert.equal(sinceRes.status, 200);
    assert.ok(sinceRes.body.balls.length >= 1);
    assert.ok(sinceRes.body.balls.every((b: { seq: number }) => b.seq > seq1));
    console.log("✔ GET /api/matches & GET /api/matches/demo/balls?since=<seq> verified");

    // 5b. Match History Archive endpoint
    const historyRes = await req(`${baseUrl}/api/matches/history`);
    assert.equal(historyRes.status, 200);
    assert.ok(Array.isArray(historyRes.body.history) && historyRes.body.history.length >= 10);
    console.log(`✔ GET /api/matches/history returned ${historyRes.body.history.length} recorded/archived matches`);

    // 6. WebSocket replay with since=<seq>
    const replayed: number[] = [];
    await new Promise<void>((resolve, reject) => {
      const ws = new WebSocket(`${wsBaseUrl}/ws?matchId=demo&since=${seq1}`);
      const timer = setTimeout(() => {
        ws.close();
        reject(new Error("Timed out waiting for WS replay"));
      }, 4000);
      ws.on("message", (data) => {
        const msg = JSON.parse(String(data));
        if (msg.type === "ball" && typeof msg.seq === "number") {
          replayed.push(msg.seq);
          if (replayed.length >= 1) {
            clearTimeout(timer);
            ws.close();
            resolve();
          }
        }
      });
      ws.on("error", reject);
    });
    assert.ok(replayed[0] > seq1);
    console.log(`✔ WS /ws?matchId=demo&since=${seq1} replayed seq [${replayed.join(", ")}]`);

    // 7. Predictions: predict next over, reject duplicate (409), complete over, check leaderboard
    const matchDetail = await req(`${baseUrl}/api/matches/demo`);
    const target = matchDetail.body.scorecard.nextPredictableOver;
    if (target) {
      const pred1 = await req(`${baseUrl}/api/matches/demo/predictions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${fanToken}` },
        body: JSON.stringify({ innings: target.innings, over: target.over, bucket: "6-10" })
      });
      assert.equal(pred1.status, 201);

      const dup = await req(`${baseUrl}/api/matches/demo/predictions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${fanToken}` },
        body: JSON.stringify({ innings: target.innings, over: target.over, bucket: "0-5" })
      });
      assert.equal(dup.status, 409);

      // Invalid bucket
      const badBucket = await req(`${baseUrl}/api/matches/demo/predictions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${fanToken}` },
        body: JSON.stringify({ innings: target.innings, over: target.over, bucket: "99+" })
      });
      assert.equal(badBucket.status, 400);
      console.log("✔ POST /api/matches/demo/predictions validates bucket & prevents duplicates (409)");
    }

    const lb = await req(`${baseUrl}/api/matches/demo/leaderboard`);
    assert.equal(lb.status, 200);
    assert.ok(Array.isArray(lb.body.leaderboard));
    console.log("✔ GET /api/matches/demo/leaderboard verified");

    // 8. Chat moderation (422) + Rate limit (5 msgs / 10s -> 429)
    const abuse = await req(`${baseUrl}/api/matches/demo/chat`, {
      method: "POST",
      headers: { Authorization: `Bearer ${fanToken}` },
      body: JSON.stringify({ text: "You are a total asshole idiot" })
    });
    assert.equal(abuse.status, 422);
    console.log("✔ POST /api/matches/demo/chat blocks abuse with HTTP 422");

    for (let i = 1; i <= 5; i++) {
      const ok = await req(`${baseUrl}/api/matches/demo/chat`, {
        method: "POST",
        headers: { Authorization: `Bearer ${fanToken}` },
        body: JSON.stringify({ text: `Great shot number ${i}!` })
      });
      assert.equal(ok.status, 201, `Expected message ${i} to succeed`);
    }
    const throttled = await req(`${baseUrl}/api/matches/demo/chat`, {
      method: "POST",
      headers: { Authorization: `Bearer ${fanToken}` },
      body: JSON.stringify({ text: "Message 6 should be rate limited!" })
    });
    assert.equal(throttled.status, 429);
    console.log("✔ POST /api/matches/demo/chat enforces rate limit (5 / 10s -> HTTP 429)");

    // 9. Ask the match (grounded + refusal)
    const askTop = await req(`${baseUrl}/api/matches/demo/ask`, {
      method: "POST",
      body: JSON.stringify({ question: "Who is the top scorer?" })
    });
    assert.equal(askTop.status, 200);
    assert.ok(typeof askTop.body.answer === "string" && askTop.body.answer.length > 5);

    const askWeather = await req(`${baseUrl}/api/matches/demo/ask`, {
      method: "POST",
      body: JSON.stringify({ question: "What will the weather be tomorrow?" })
    });
    assert.equal(askWeather.status, 200);
    assert.equal(askWeather.body.refused, true);
    console.log("✔ POST /api/matches/demo/ask returns grounded answers & refuses out-of-scope");

    console.log("\n✅ ALL CONTRACT CHECKS PASSED!\n");
  } finally {
    if (isolated) await isolated.close();
  }
}

main().catch((err) => {
  console.error("\n❌ CONTRACT TEST FAILED:", err);
  process.exit(1);
});
