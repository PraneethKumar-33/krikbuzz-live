<div align="center">

<img src="client/public/icon.svg?v=2" alt="Krikbuzz Live Logo" width="84" height="84" />

# Krikbuzz Live

**Real-time cricket match centre with sub-second WebSocket fan-out, gap-free reconnect replay, over predictions, AI-moderated fan chat, and strictly grounded Gemini AI commentary & Q&A.**

<p>
  <a href="https://krikbuzz-live-e21v.onrender.com">
    <img src="https://img.shields.io/badge/LIVE_DEMO-Render-00A260?style=for-the-badge&logo=render&logoColor=white" alt="Live Demo on Render" />
  </a>
  <a href="https://krikbuzz-live-seven-umber.vercel.app/">
    <img src="https://img.shields.io/badge/UI_MIRROR-Vercel-0F141A?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel UI Mirror" />
  </a>
  <a href="https://github.com/PraneethKumar-33/krikbuzz-live/blob/main/ARCHITECTURE.md">
    <img src="https://img.shields.io/badge/DOCS-ARCHITECTURE.md-0057FF?style=for-the-badge" alt="Architecture Docs" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Node.js-24.x-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 24" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=0F141A" alt="React 19" />
  <img src="https://img.shields.io/badge/WebSockets-Native_ws-00A260?style=flat-square" alt="Native WebSockets" />
  <img src="https://img.shields.io/badge/AI-Gemini_3.5_Flash_Lite-8E75B2?style=flat-square&logo=googlegemini&logoColor=white" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/DB-SQLite_%2F_PostgreSQL-336791?style=flat-square&logo=postgresql&logoColor=white" alt="SQLite / PostgreSQL" />
  <img src="https://img.shields.io/badge/Tests-12_Unit_%7C_13_Contract_%7C_50_WS-00A260?style=flat-square" alt="Tests Verified" />
</p>

*Built for **AccioJob India AI Open · Round 2 (Full Stack Developer · Build)**.*

</div>

---

## Live Preview & Showcase

![Krikbuzz Live Match Centre](docs/screenshots/01-live-match-centre.png)

> *Live production capture (`1440×860`): pulsing `Live` WebSocket badge, 7+ simultaneous live international & T20 league fixtures, `4 FOUR!` celebration animation & Spotlight Orb, real-time Win Probability bar, mini Manhattan Over chart, stadium attendance & simulated weather, and always-visible `Predict | Chat | Ask AI | Ranks` panel.*

<br />

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/02-stats-corner.png" alt="Stats Corner with Top-3 Podium" />
      <br /><sub><b>Stats Corner</b> — Stadium hero banner, Top-3 jersey podium & filterable leaderboards</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/03-points-tables.png" alt="Verified Season-by-Season Points Tables" />
      <br /><sub><b>Points Tables</b> — Verified season dropdowns (WTC, IPL, BBL, SA20 w/ BP, WPL) & Champions</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/04-series-schedule.png" alt="Series Poster Carousel & Schedule" />
      <br /><sub><b>Series & Schedule</b> — Split-flag poster carousel, monthly calendar & format filters</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/05-news-editorial.png" alt="News Editorial Split Hero" />
      <br /><sub><b>News Editorial</b> — Serif split hero, category sub-nav & full article reader modal</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/06-responsive-theme.png" alt="Responsive Mobile & Tablet Layout with Theme Switcher" width="72%" />
      <br /><sub><b>Responsive Mobile/Tablet View</b> — Compact header with Dark / Light / System theme switcher, OS notification bell & live bottom match tabs</sub>
    </td>
  </tr>
</table>

---

## Live Links & Test Accounts

| Surface | URL | Purpose |
| :--- | :--- | :--- |
| **Primary Full-Stack Live Link** | **https://krikbuzz-live-e21v.onrender.com** | Single-origin UI + REST API + native `/ws` + 24/7 ball simulator *(submit this URL to evaluators)* |
| **Vercel CDN UI Mirror** | https://krikbuzz-live-seven-umber.vercel.app/ | Static React PWA frontend connected to Render backend (`/api/*` proxied, `wss://` direct) |
| **Health Check** | https://krikbuzz-live-e21v.onrender.com/api/health | `{ "status": "ok", "db": "sqlite", "llm": { ... } }` |

### Test Logins

- **Always-live Match ID:** `demo` (**India vs Australia**, Men's T20I, Wankhede Stadium, 6 overs/innings, 1 ball every `2.5s`, looping forever with strictly increasing `seq`).
- **9 Live Fixtures:** `demo`, `ind-w-aus-w`, `ind-eng-odi`, `ind-aus-test`, `eng-w-sa-w-odi`, `ipl-mi-csk`, `ipl-rcb-kkr`, `bbl-six-sco`, `sa20-mic-sec`.

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Fan** | `fan@krikbuzz.live` | `Fan@Krikbuzz2026` *(or `DEMO_FAN_PASSWORD`)* | Predict overs, chat, Ask AI, view leaderboard |
| **Admin** | `admin@krikbuzz.live` | Set via `ADMIN_PASSWORD` on Render | Full fan access + `POST /api/matches/demo/simulate` control panel |

*(Any new user can sign up via the UI or `POST /api/auth/signup`; the server strictly forces `role: "fan"`.)*

---

## System Architecture

```mermaid
flowchart TB
    subgraph Clients["Clients (Mobile-First PWA)"]
        WEB["React 19 + Tailwind SPA<br/>(Render or Vercel CDN)"]
        SW["Service Worker (sw.js)<br/>Offline Shell + OS Notifications"]
        TEST["Evaluator / 50-WS Load Clients"]
    end

    subgraph Server["Persistent Node 24 Server (Single Origin on Render)"]
        REST["Express 5 REST API<br/>(/api/auth, /api/matches, /chat, /ask)"]
        AUTH["Auth & RBAC<br/>(scrypt + Bearer JWT)"]
        RL["Atomic Sliding-Window<br/>Rate Limiter (5 msgs / 10s)"]
        HUB["Native ws Hub<br/>(/ws?matchId=&since=<seq>)"]
        SIM["24/7 Ball Simulator<br/>(9 fixtures · demo @ 2.5s)"]
        ENG["Pure Scorecard &<br/>Prediction Engine"]
        AI["AI Pipeline<br/>(Gemini @google/genai + Grounding Guards)"]
    end

    subgraph Data["Persistence & Scale-Out"]
        DB[("PostgreSQL (prod)<br/>node:sqlite (zero-config)")]
        REDIS[("Redis Pub/Sub<br/>(optional G1 multi-instance)")]
    end

    WEB -->|HTTPS REST| REST
    WEB -->|WSS live + replay| HUB
    SW -.->|Offline cache & tray alerts| WEB
    TEST -->|REST + WSS| REST
    TEST -->|WSS 50-client fan-out| HUB
    REST --> AUTH --> ENG
    REST --> RL --> AI
    SIM --> ENG
    ENG --> DB
    ENG --> HUB
    ENG -.->|Async non-blocking| AI
    AI -.->|commentary / innings_summary| HUB
    HUB <-->|Pub / Sub| REDIS
```

### Gap-Free Reconnect Replay (`since=<seq>`)

```mermaid
sequenceDiagram
    participant C as Reconnecting Fan
    participant H as WsHub (/ws)
    participant DB as Database

    C->>H: Connect /ws?matchId=demo&since=52
    Note over H: Socket enters BUFFERING mode<br/>(lastSentSeq = 52)
    H->>DB: SELECT * FROM balls WHERE seq > 52 ORDER BY seq ASC
    par Live ball arrives mid-query
        H-->>H: Buffer live ball seq=55
    and Replay query finishes
        DB-->>H: Missed balls [53, 54, 55]
    end
    H->>C: Send [53, 54, 55] in strict order
    Note over H: Flush buffer: drop seq=55 (55 <= lastSentSeq)<br/>Switch to LIVE mode
    H->>C: Live ball seq=56
```

### Verified Production Performance (Live Render Free Tier)

| Benchmark | Result | Target |
| :--- | :--- | :--- |
| **50-client WebSocket fan-out** (`wss://krikbuzz-live-e21v.onrender.com`) | **`p50=876ms · p95=947ms · p99=953ms · max=956ms`** | `< 1000ms` ✅ |
| **10-client reconnect replay** (`since=52`) | **`[53, 54, 55]` strict order · `0` duplicates** | Zero missed/dupes ✅ |
| **Parallel chat burst rate limit** (`6` simultaneous POSTs) | **`201,201,201,201,201,429`** | `5 / 10s` atomic ✅ |
| **Chat abuse moderation** | **HTTP `422`** (quota preserved) | Block abuse (`422`) ✅ |
| **Unit & contract test suites** | **`12 / 12` unit · `13 / 13` contract** | 100% pass ✅ |

> Full ER diagram, anti-hallucination pipeline, trade-offs, and **100,000-fan scaling walkthrough answers** live in [`ARCHITECTURE.md`](./ARCHITECTURE.md).

---

## Key Features & Status Matrix

| ID | Feature | Status | Implementation Highlights |
| :--- | :--- | :---: | :--- |
| **M1** | Auth & Roles (`fan` / `admin`) | ✅ Done | `scrypt` salted hashes, Bearer JWT, server-enforced `role: "fan"` on signup |
| **M2** | Sequenced Live Feed & Scorecard | ✅ Done | Legal vs extra deliveries (`wide`, `no_ball`, `bye`, `leg_bye`), accurate overs (`X.Y`), CRR, batting/bowling tables |
| **M3** | Realtime WS + Replay-Before-Live | ✅ Done | Buffering + `seq > lastSentSeq` dedup, monotonic `seq` across demo loops, verified 50-client `< 1s` |
| **M4** | Predictions & Live Leaderboard | ✅ Done | DB `UNIQUE` constraint (`409` on duplicate), locked on over start, `10` exact / `3` adjacent / `0` opposite |
| **M5** | Fan Chat + Rate Limit + Moderation | ✅ Done | Atomic post-moderation sliding window (`5 / 10s → 429`) + rule & AI moderation (`422`) |
| **M6a** | Non-blocking AI Commentary | ✅ Done | Ball broadcasts first; AI commentary updates asynchronously via WS `commentary` event |
| **M6b** | Grounded "Ask the match" | ✅ Done | `MatchFactsSnapshot` computed from DB + numeric grounding verifier + explicit out-of-scope refusal |
| **M7** | Product Quality & Mobile UX | ✅ Done | CREX-inspired desktop & mobile layout, Dark / Light / System theme (mobile + desktop), ARIA basics, loading/error states |
| **G1** | Redis Pub/Sub (2-instance scaling) | ✅ Done | `RedisBroker` (`ioredis`) activates via `REDIS_URL`; `docker-compose.yml` + `nginx.conf` included |
| **G2** | AI Innings Summary (3 highlights) | ✅ Done | Generated when innings ends & pushed live via WS `innings_summary` |
| **Bonus 1** | Offline-ready PWA | ✅ Done | `manifest.webmanifest`, `sw.js` (`krikbuzz-shell-v3`) shell caching & offline banner |
| **Bonus 2** | Voice "Ask the match" | ✅ Done | Web Speech API mic input + optional `speechSynthesis` read-aloud |
| **Bonus 3** | OS Notification Bar Wicket Alerts | ✅ Done | Real PNG icons (`icon-192.png` / `icon-512.png`), SW `showNotification` + `Notification` fallback for Windows Notification Center & Android shade |
| **Extra** | Full CREX Match Centre | ✅ Done | `Series`, `Teams`, `Fixtures`, `Stats Corner`, `Rankings`, `News`, `Results Archive` (`match_history` DB table), verified season-by-season WTC/IPL/BBL/SA20/WPL tables & Champions, animated `FOUR`/`SIX`/`WICKET` overlays, clickable player career modals & optional Cricsheet JSON importer (`scripts/import-cricsheet.ts`) |

*(Data honesty note: Live match balls/scores/chat/predictions/history are persisted in DB; stadium weather, player 10-innings form curves, Stats Corner leaderboards, Rankings snapshots, and News editorial items are clearly labeled self-contained demo/snapshot datasets. Historical IPL 2019–2026, BBL|12–15, SA20 2023–2026, WPL 2023–2026, and WTC 2019–2025 tables & champions reflect verified official standings.)*

---

## Required API & WebSocket Contract

| Endpoint / Channel | Auth | Contract |
| :--- | :--- | :--- |
| `GET /api/health` | Public | `{ "status": "ok", ... }` |
| `POST /api/auth/signup` | Public | `{ email, password, name }` → `201 { token, user }` (`role: "fan"`) |
| `POST /api/auth/login` | Public | `{ email, password }` → `200 { token, user }` (Bearer JWT) |
| `GET /api/matches` | Public | Lists all live matches including `demo` with scorecard summary |
| `GET /api/matches/:id` | Public | Full match state, Playing XI, toss, weather, attendance, win prob, scorecard |
| `GET /api/matches/:id/balls?since=<seq>` | Public | `{ balls: [...] }` strictly after `seq`, ascending |
| `GET /api/matches/history` | Public | Recorded completed live matches + archive (`?format=`, `?category=`, `?search=`) |
| `WS /ws?matchId=<id>&since=<seq>` | Public | JSON `{ "type": "ball", "seq": <int>, ... }` replay-before-live + `commentary`, `chat`, `leaderboard`, `innings_summary`, `match_reset` |
| `POST /api/matches/:id/predictions` | Bearer | `{ innings, over, bucket }` (`0-5`, `6-10`, `11+`), locked on start, `409` duplicate |
| `GET /api/matches/:id/leaderboard` | Public | Live ranked standings |
| `GET /api/matches/:id/chat` | Public | Recent approved chat messages |
| `POST /api/matches/:id/chat` | Bearer | `{ text }`, `5 / 10s` (`429`), moderation (`422`) |
| `POST /api/matches/:id/ask` | Optional | `{ question }` → `{ answer, grounded, refused, source, citations }` |
| `POST /api/matches/:id/simulate` | Admin | `401` unauth, `403` fan, `201` admin |

---

## Local Setup & Commands

**Prerequisites:** Node.js `>= 22.5` (tested on Node `24.20.0` with built-in `node:sqlite`). No Docker, Postgres, or Redis required locally.

```bash
# 1. Install dependencies
npm install

# 2. Optional environment configuration (runs zero-config out of the box)
cp .env.example .env

# 3. Build client & server
npm run build

# 4. Start the single-origin server (UI + REST API + /ws + simulator)
npm start
# → http://localhost:3000
```

```bash
# Development hot-reload
npm run dev

# Verification suites
npm run typecheck
npm test                # Vitest unit tests (12/12)
npm run test:contract   # Full API + WS contract suite (13/13)
npm run test:load       # 50-client WS fan-out + 10-client reconnect replay

# Run tests directly against production
BASE_URL=https://krikbuzz-live-e21v.onrender.com npm run test:load

# Horizontal scaling demo (G1: 2 API instances + Redis + Nginx)
docker compose up --build
```

### Environment Variables

See [`.env.example`](./.env.example) for the complete list:
`PORT`, `JWT_SECRET`, `DATABASE_URL` (optional Postgres; defaults to SQLite), `REDIS_URL` (optional G1 pub/sub), `GEMINI_API_KEY`, `GEMINI_MODEL` (`gemini-3.5-flash-lite`), `OPENAI_COMPAT_API_KEY` / `OPENAI_COMPAT_BASE_URL` / `OPENAI_COMPAT_MODEL` (optional Groq/OpenRouter fallback), `ENABLE_SIMULATOR`, `BALL_INTERVAL_MS` (`2500`), `OVERS_PER_INNINGS` (`6`), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DEMO_FAN_EMAIL`, `DEMO_FAN_PASSWORD`.

---

## AI Usage Log

### Runtime AI (in-app, server-side only)
- **SDK & Model:** Official `@google/genai` SDK (Interactions API, `store: false`), default `gemini-3.5-flash-lite` via [`llmClient.ts`](server/src/ai/llmClient.ts), with optional OpenAI-compatible fallback (Groq / OpenRouter).
- **Ball Commentary (`M6a`):** Receives strictly one ball's JSON fields; executed asynchronously after WS broadcast (`3.2s` timeout) so live delivery latency is never affected.
- **Chat Moderation (`M5`):** Instant rule-based filter (`< 1ms`) + structured JSON AI moderation (`2.8s` timeout); blocks abuse with HTTP `422` without consuming rate-limit quota.
- **Ask the Match (`M6b`):** Computes exact `MatchFactsSnapshot` from DB balls, rejects off-topic prompts upfront, enforces JSON output, verifies every numeric token against allowed snapshot numbers, and falls back deterministically or refuses if ungrounded.
- **Innings Summary (`G2`):** Generates 3 factual highlights from the completed innings JSON summary (`5s` timeout).

### Development AI Disclosure
Built with AI-assisted coding (architecture design, TypeScript/React implementation, SVG brand assets, unit/contract/load tests, and documentation). Every endpoint, security boundary, cricket rule, and grounding guard was verified with automated tests and live production browser checks.

---

## Submission 3-Line Summary (`527 / 600` chars)

> Krikbuzz Live is a mobile-first live cricket match centre with sub-second WebSocket fan-out, gap-free reconnect replay, over predictions with live leaderboard, AI-moderated fan chat, non-blocking commentary, and grounded Q&A. Built with Node 24, TypeScript, Express, native `ws`, React/Tailwind PWA, SQLite/PostgreSQL persistence, optional Redis pub/sub, and Gemini (`@google/genai`) protected by numeric grounding guards. Next, I would add VAPID Web Push, Kafka-backed ingestion, and edge WS gateways to scale beyond 100k concurrent fans.
