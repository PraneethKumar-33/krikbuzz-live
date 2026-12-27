# Krikbuzz Live — Real-Time Cricket Match Centre with AI

A mobile-first, real-time cricket match centre featuring sub-second WebSocket fan-out, gap-free reconnect replay, over-by-over predictions with live leaderboard, AI-moderated fan chat, non-blocking AI commentary, and strictly grounded "Ask the match" Q&A.

> Built for **AccioJob India AI Open · Round 2 (Full Stack Developer · Build)**.

---

## Live Demo & Test Logins

- **Live URL:** https://krikbuzz-live-e21v.onrender.com
- **Always-Live Match ID:** `demo` (**India vs Australia**, Men's T20I, Wankhede Stadium, 6 overs/innings, 1 ball every 2.5s, looping forever with strictly increasing `seq`)
- **Additional Live Fixtures (9 total across Men, Women & T20 Leagues):** `ind-w-aus-w`, `ind-eng-odi`, `ind-aus-test`, `eng-w-sa-w-odi`, `ipl-mi-csk`, `ipl-rcb-kkr`, `bbl-six-sco`, `sa20-mic-sec` — each with real 11-player squads, coin toss, post-toss Playing XI declaration, stadium capacity & live attendance, simulated weather/pitch conditions, and real-time win probability bar.
- **Full CREX Match Centre UI:** `Home`, `Series`, `Teams`, `Fixtures`, `Stats Corner` (stadium podium & filters), `Rankings` (Men's & Women's Test/ODI/T20I), `News` (editorial feed), plus `More ▾` (`Points Tables` with season-by-season verified WTC/IPL/BBL/SA20/WPL tables & champions, `Results Archive`, and `Dark / Light / System` theme switcher).

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Fan** | `fan@krikbuzz.live` | `Fan@Krikbuzz2026` *(or configured `DEMO_FAN_PASSWORD`)* | Predict overs, chat, ask AI, view leaderboard |
| **Admin** | `admin@krikbuzz.live` | Configured via `ADMIN_PASSWORD` on Render | Full fan access + `POST /api/matches/demo/simulate` control bar |

*(Change default passwords via environment variables in production. You can also sign up any new fan account; the server strictly enforces `role: "fan"`.)*

---

## Local Setup

**Prerequisites:** Node.js `>= 22.5` (tested on Node `24.20.0` using built-in `node:sqlite`). No Docker, Postgres, or Redis is required to run locally.

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (optional — runs zero-config out of the box)
cp .env.example .env

# 3. Build client & server
npm run build

# 4. Start the single-origin server (UI + REST API + /ws + ball simulator)
npm start
```

Open `http://localhost:3000`.

For live development with hot reload:
```bash
npm run dev
```

### Environment Variables

See [`.env.example`](./.env.example) for all options:
- `PORT` (default `3000`)
- `JWT_SECRET` (random strong secret in production)
- `DATABASE_URL` (optional PostgreSQL connection string e.g. Neon/Supabase; falls back to local `node:sqlite` at `SQLITE_PATH`)
- `REDIS_URL` (optional Redis pub/sub URL for G1 horizontal scaling across 2+ instances)
- `GEMINI_API_KEY` (optional Google AI Studio key; default model `gemini-3.5-flash-lite`)
- `OPENAI_COMPAT_API_KEY` / `OPENAI_COMPAT_BASE_URL` / `OPENAI_COMPAT_MODEL` (optional Groq/OpenRouter fallback)
- `ENABLE_SIMULATOR`, `BALL_INTERVAL_MS` (`2500`), `OVERS_PER_INNINGS` (`6`)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DEMO_FAN_EMAIL`, `DEMO_FAN_PASSWORD`

---

## Required API & WebSocket Contract

| Endpoint / Channel | Auth | Description |
| :--- | :--- | :--- |
| `GET /api/health` | Public | `{ "status": "ok", ... }` (plus DB, broker, WS client count, LLM status) |
| `POST /api/auth/signup` | Public | `{ email, password, name }` → `201 { token, user }` (server forces `role: "fan"`) |
| `POST /api/auth/login` | Public | `{ email, password }` → `200 { token, user }` (Bearer JWT) |
| `GET /api/matches` | Public | Lists matches including always-live `demo` with scorecard summary |
| `GET /api/matches/:id` | Public | Full match state, batting/bowling cards, overs, innings summaries |
| `GET /api/matches/:id/balls?since=<seq>` | Public | Returns `{ balls: [...] }` strictly after `seq`, ordered ascending |
| `GET /api/matches/history` | Public | Returns recorded completed live matches + international/league archive (`?format=`, `?category=`, `?search=`) |
| `WS /ws?matchId=<id>&since=<seq>` | Public | JSON `{ "type": "ball", "seq": <int>, ... }` replay-before-live + `commentary`, `chat`, `leaderboard`, `innings_summary`, `match_reset` |
| `POST /api/matches/:id/predictions` | Bearer | `{ innings, over, bucket }` where bucket is `0-5`, `6-10`, or `11+`. Locked on over start, 1 per fan per over (`409` on duplicate/locked) |
| `GET /api/matches/:id/leaderboard` | Public | Live ranked standings (`10` exact, `3` adjacent, `0` opposite) |
| `GET /api/matches/:id/chat` | Public | Recent approved chat messages |
| `POST /api/matches/:id/chat` | Bearer | `{ text }`, rate limit **5 / 10s** (`429`), AI + rule moderation blocking abuse (**`422`**) |
| `POST /api/matches/:id/ask` | Optional Bearer | `{ question }` → `{ answer, grounded, refused, source, citations }` |
| `POST /api/matches/:id/simulate` | Admin Bearer | `401` unauth, `403` fan, `201` admin — triggers next delivery immediately (supports optional `{ runs, wicket, extra }`) |

---

## Feature Status Matrix

| ID | Feature | Status | Notes |
| :--- | :--- | :--- | :--- |
| **M1** | Auth & Roles (`fan` / `admin`) | ✅ Done | `scrypt` salted password hashes + JWT Bearer; server-enforced roles |
| **M2** | Sequenced Live Feed & Scorecard | ✅ Done | Legal vs extra deliveries (`wide`, `no_ball`, `bye`, `leg_bye`), accurate overs (`X.Y`), RR, batting/bowling tables |
| **M3** | Realtime WS + Replay-Before-Live | ✅ Done | Buffers live events during DB replay, deduplicates by `seq`, heartbeat ping/pong, verified 50-client test `< 1s` |
| **M4** | Predictions & Live Leaderboard | ✅ Done | DB `UNIQUE` prevents duplicates, locked once over starts, 10/3/0 scoring, live WS leaderboard updates |
| **M5** | Fan Chat + Rate Limit + Moderation | ✅ Done | Sliding window 5 msgs / 10s (`429`) + rule & AI moderation blocking abuse (`422`) |
| **M6a** | Non-blocking AI Ball Commentary | ✅ Done | Ball broadcasts first; AI commentary updates asynchronously via WS `commentary` event |
| **M6b** | Grounded "Ask the match" | ✅ Done | DB-computed JSON facts snapshot + numeric grounding verifier + explicit refusal for out-of-scope questions |
| **M7** | Mobile-First UX & Accessibility | ✅ Done | Responsive dark broadcast UI, loading/empty/error states, ARIA live regions, keyboard-accessible tabs & modal |
| **G1** | Redis Pub/Sub (2-instance scaling) | ✅ Done | `RedisBroker` (`ioredis`) activates when `REDIS_URL` is set; `docker-compose.yml` + `nginx.conf` included |
| **G2** | AI Innings Summary (3 highlights) | ✅ Done | Generated when innings ends and pushed live via WS `innings_summary` |
| **Bonus 1** | Offline-ready PWA | ✅ Done | `manifest.webmanifest`, `sw.js` shell caching, cached scorecard banner when offline |
| **Bonus 2** | Voice "Ask the match" | ✅ Done | Web Speech API mic input + optional `speechSynthesis` read-aloud |
| **Bonus 3** | Wicket Push Notifications | ✅ Done | Opt-in Browser Notification API + SW `showNotification` (`icon-192.png`, `vibrate`, Windows Notification Center + Android shade) on wickets & match results (in-app toast fallback) |

---

## Testing & Verification

```bash
# Typecheck client + server
npm run typecheck

# Unit tests (scorecard engine, predictions, AI guards & moderation)
npm test

# Full API & WebSocket contract suite (spawns isolated in-memory server)
npm run test:contract

# 50-client WebSocket fan-out (< 1s) & disconnect/reconnect replay test
npm run test:load

# Test against a deployed live URL
BASE_URL=https://your-app.onrender.com npm run test:contract
BASE_URL=https://your-app.onrender.com npm run test:load
```

---

## Deployment (Single-Origin Persistent Server)

Because this app runs a stateful WebSocket hub (`/ws`) and a 24/7 looping ball simulator (`demo`), deploy it as a **persistent container** rather than serverless functions.

### Recommended: Render + Neon PostgreSQL
1. Push this repository to a **public GitHub repo** (no secrets — `.gitignore` excludes `.env` and `data/`).
2. Create a free PostgreSQL database on [Neon](https://neon.tech) and copy its `DATABASE_URL`.
3. Create a free Gemini API key in [Google AI Studio](https://aistudio.google.com).
4. In [Render](https://render.com), click **New → Blueprint** and select your repo — Render detects [`render.yaml`](./render.yaml) and [`Dockerfile`](./Dockerfile) automatically.
5. Set `DATABASE_URL`, `GEMINI_API_KEY`, `ADMIN_PASSWORD`, and `DEMO_FAN_PASSWORD` in Render's Environment dashboard.
6. Verify `https://<your-app>.onrender.com/api/health` returns `{ "status": "ok" }` and open the URL in an **incognito window**.
7. *(Keep-alive tip for free tier)* Point a free monitor (e.g., UptimeRobot) at `GET /api/health` every 10 minutes so the instance stays warm until 31 Jan.

### Horizontal Scaling Demo (G1)
```bash
docker compose up --build
```
Starts `redis`, `api-1` (simulator on), `api-2` (simulator off), and `nginx` on `http://localhost:8080`. Balls broadcast from `api-1` flow through Redis pub/sub to clients connected to `api-2`.

---

## AI Usage Log

### Runtime AI (in-app)
- **SDK & Model:** Official `@google/genai` SDK (Interactions API, `store: false`), defaulting to `gemini-3.5-flash-lite` (configurable via `GEMINI_MODEL`). Optional OpenAI-compatible fallback (`GROQ`/`OpenRouter`).
- **Commentary (M6a):** Receives strictly a single ball's JSON fields (`over`, `batter`, `bowler`, `runsOffBat`, `extraType`, `isWicket`, `scoreAfter`, `runRate`). Executed asynchronously after the WS ball broadcast so it never adds latency to the live feed. Falls back to crisp deterministic cricket commentary if unconfigured/timed out (`3.2s`).
- **Chat Moderation (M5):** Defense-in-depth — instant deterministic profanity/threat/spam filter (`< 1ms`) followed by structured JSON AI moderation (`{"allowed": boolean, "reason": string}`, `2.8s` timeout). Blocks abuse with HTTP `422`.
- **Ask the Match (M6b):** Strict grounding pipeline — computes exact stats JSON from stored DB balls (`MatchFactsSnapshot`), rejects out-of-scope questions upfront, enforces JSON-only schema, validates every numeric token in the LLM output against allowed numbers in the snapshot, and falls back to deterministic query handlers / refusal if ungrounded or timed out (`5.5s`).
- **Innings Summary (G2):** Generates exactly 3 factual highlights from the completed innings JSON summary (`5s` timeout).

### Development AI Disclosure
Built with AI-assisted coding (architecture design, TypeScript/React scaffolding, unit/contract/load test authoring, and documentation drafting). Every endpoint, security boundary, cricket rule, and grounding check was verified with automated tests.

---

## Submission 3-Line Summary (copy into form, < 600 chars)

> Krikbuzz Live is a mobile-first live cricket match centre with sub-second WebSocket updates, gap-free reconnect replay, over predictions with live leaderboard, AI-moderated fan chat, non-blocking commentary, and grounded Q&A. Built with Node 24, TypeScript, Express, native `ws`, React/Tailwind PWA, SQLite/PostgreSQL persistence, optional Redis pub/sub for multi-instance fan-out, and Gemini (`@google/genai`) protected by numeric grounding guards. Next, I would add VAPID Web Push, Kafka-backed ingestion, and edge WS gateways to scale beyond 100k concurrent fans.
