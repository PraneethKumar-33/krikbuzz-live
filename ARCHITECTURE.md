# Krikbuzz Live — Architecture & Design

## 1. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Clients["Clients"]
        SPA["Mobile-First React PWA"]
        SW["Service Worker (Shell + Offline Cache)"]
        EVAL["Contract / 50-WS Load Clients"]
    end

    subgraph Edge["Single-Origin Server (or Nginx -> api-1, api-2)"]
        REST["Express REST API (/api/*)"]
        AUTH["Auth & RBAC (JWT + scrypt)"]
        RL["Sliding-Window Limiter (5 / 10s)"]
        HUB["Native ws Hub (/ws?matchId=&since=)"]
        SIM["Ball Simulator (demo: 2.5s loop)"]
        ENG["Pure Scorecard & Prediction Engine"]
        AI["AI Service (Gemini @google/genai + Guards)"]
    end

    subgraph Storage["Storage & Pub/Sub"]
        DB[("PostgreSQL (prod) / node:sqlite (dev)")]
        REDIS[("Redis Pub/Sub (optional G1)")]
    end

    SPA -->|HTTPS REST| REST
    SPA -->|WSS| HUB
    SW -.->|Offline shell| SPA
    EVAL -->|REST + WSS| REST
    EVAL -->|WSS replay/live| HUB
    REST --> AUTH --> ENG
    REST --> RL --> AI
    SIM --> ENG
    ENG --> DB
    ENG --> HUB
    ENG -.->|Async non-blocking| AI
    AI -.->|commentary / innings_summary| HUB
    HUB <-->|Publish / Subscribe| REDIS
```

**Why a single origin?** Serving the built React SPA, Express REST API, native `ws` hub, and background ball simulator from one Node process eliminates CORS complexity, simplifies WebSocket upgrades behind reverse proxies, and deploys cleanly as a single container on Render/Railway/Docker.

---

## 2. Data Model (ER Diagram)

```mermaid
erDiagram
    USERS ||--o{ PREDICTIONS : places
    USERS ||--o{ CHAT_MESSAGES : sends
    MATCHES ||--o{ BALLS : records
    MATCHES ||--o{ PREDICTIONS : scores
    MATCHES ||--o{ CHAT_MESSAGES : hosts

    USERS {
        text id PK
        text email UK
        text password_hash "scrypt salt:hash"
        text name
        text role "fan | admin"
        timestamp created_at
    }

    MATCHES {
        text id PK "demo"
        text status "live | innings_break | completed"
        int overs_per_innings
        int loop_number "1, 2, 3..."
        int current_innings "1 | 2"
        int last_seq "strictly increasing forever"
        text innings_summaries_json
        timestamp updated_at
    }

    BALLS {
        text id PK
        text match_id FK
        int loop_number
        int seq "UNIQUE(match_id, seq)"
        int innings
        int over_num "1-based"
        int ball_in_over
        boolean is_legal "false for wide/no_ball"
        text batter
        text bowler
        int runs_off_bat
        int extra_runs
        text extra_type "wide|no_ball|bye|leg_bye"
        int total_runs
        boolean is_wicket
        int score_after
        int wickets_after
        text overs_display
        float run_rate
        text commentary
        text commentary_source "ai | fallback"
    }

    PREDICTIONS {
        text id PK
        text match_id FK
        int loop_number
        text user_id FK
        int innings
        int over_num
        text bucket "0-5 | 6-10 | 11+"
        text status "pending | scored"
        int actual_runs
        int points_awarded "0 | 3 | 10"
    }

    CHAT_MESSAGES {
        text id PK
        text match_id FK
        text user_id FK
        text user_name
        text text
        timestamp created_at
    }
```

**Key Integrity Constraints:**
- `UNIQUE(match_id, seq)` on `balls` guarantees monotonic, duplicate-free delivery sequences.
- `UNIQUE(match_id, loop_number, user_id, innings, over_num)` on `predictions` prevents double predictions even under concurrent race conditions (`409 Conflict`).
- `matches.last_seq` **never resets to zero** when the `demo` match loops — instead `loop_number` increments (`1 → 2 → 3...`). Reconnecting clients passing `since=<seq>` always receive strictly newer sequence numbers. Old archived loops beyond `loop_number - 1` are pruned automatically so database size stays bounded indefinitely.

---

## 3. Replay-Before-Live WebSocket Protocol (M3)

```mermaid
sequenceDiagram
    participant C as Reconnecting Client
    participant H as WsHub (/ws)
    participant DB as Database

    C->>H: Connect /ws?matchId=demo&since=42
    Note over H: Session enters BUFFERING state<br/>(lastSentSeq = 42, buffer = [])
    H->>DB: SELECT * FROM balls WHERE match_id='demo' AND seq > 42 ORDER BY seq ASC
    par Live ball arrives mid-query
        H-->>H: Ball seq=45 appended to session.buffer
    and DB returns missed rows
        DB-->>H: Balls [43, 44, 45]
    end
    H->>C: Send ball seq=43 (lastSentSeq=43)
    H->>C: Send ball seq=44 (lastSentSeq=44)
    H->>C: Send ball seq=45 (lastSentSeq=45)
    Note over H: Flush session.buffer:<br/>Skip seq=45 (45 <= lastSentSeq)
    Note over H: Session enters LIVE state
    H->>C: Live ball seq=46
```

**Why this prevents race conditions:** Without a `buffering` phase, a ball emitted during the DB replay query would either be lost (if broadcast before subscription) or duplicated/out-of-order (if broadcast while replay rows are still sending). Buffering + `seq > lastSentSeq` deduplication guarantees **exactly-once, strictly ordered delivery**.

---

## 4. Anti-Hallucination Grounded AI Pipeline (M6)

```mermaid
flowchart LR
    Q["User Question / Ball / Innings"] --> P["1. Out-of-Scope Pre-filter"]
    P -->|Off-topic: weather, salary, future| R["Explicit Refusal"]
    P -->|In-scope| S["2. Deterministic MatchFactsSnapshot<br/>(computed from DB balls)"]
    S --> LLM["3. Gemini (@google/genai)<br/>Strict JSON Schema + store: false"]
    LLM --> V["4. Numeric Grounding Verifier<br/>(checks every number exists in snapshot)"]
    V -->|All numbers grounded| OK["Return Verified Answer"]
    V -->|Hallucinated number / timeout| FB["5. Deterministic Query Handler / Refusal"]
```

**Commentary latency isolation (M6a):**
1. Ball row is inserted into DB inside a transaction updating `matches.last_seq`.
2. `{ type: "ball", seq, ... }` is **immediately** broadcast to all WebSocket clients (typically `< 10ms`).
3. Only *after* fan-out does `generateBallCommentary(ball)` run asynchronously.
4. When finished, it updates the DB row and broadcasts `{ type: "commentary", seq, commentary }`. Even if the LLM takes 3 seconds or fails, the live score is never delayed.

---

## 5. Key Trade-offs

| Decision | Benefit | Trade-off |
| :--- | :--- | :--- |
| Native `ws` over Socket.IO | Zero protocol framing overhead, works with raw WebSocket test harnesses, faster 50+ client fan-out | Manual heartbeat, rooms, and reconnect backoff (implemented cleanly in `wsHub.ts` and `useMatchStream.ts`) |
| Single-origin server | Zero CORS issues, one deployment URL, works cleanly behind proxies | Static assets served by Node instead of a global CDN (acceptable at hackathon scale; offload to CDN at 100k+) |
| Dual DB adapter (`node:sqlite` + `pg`) | Zero-setup local dev & instant in-memory tests, plus durable PostgreSQL in production | Small amount of duplicated SQL mapping code between `sqlite.ts` and `postgres.ts` |
| Disabled WS `perMessageDeflate` | Saves CPU per broadcast across 50+ clients for sub-second delivery | Slightly larger JSON wire payloads (~1 KB/ball) |
| Deterministic fallbacks for AI | Zero downtime, zero hangs, 100% pass rate even without API keys or during rate limits | Less expressive phrasing than live Gemini when in fallback mode (transparently tagged `source: "fallback"`) |
| Monotonic `seq` across loops | Reconnecting clients with `since=<seq>` never stall after match loop reset | Frontend tracks `loopNumber` to display current-loop scorecard cleanly |

---

## 6. Walkthrough Q&A Preparation

### Q1: How does a reconnecting fan get every missed ball without duplicates?
Each client stores `lastSeqRef.current` (the highest integer `seq` received). On reconnect, it opens `/ws?matchId=demo&since=<lastSeq>`. The server places the socket in `buffering` mode, queries `balls WHERE seq > since ORDER BY seq ASC`, streams them while updating `lastSentSeq`, then flushes any live events buffered during that query while dropping any ball where `seq <= lastSentSeq`. Only then does the socket transition to `live` fan-out.

### Q2: How do you stop the AI from inventing stats?
Three defense layers:
1. **No raw transcript guessing:** All stats (runs, wickets, overs, strike rate, economy, top scorer, top wicket-taker) are computed deterministically by `scorecardEngine.ts` directly from stored DB `balls` rows into `MatchFactsSnapshot`.
2. **Constrained prompt + structured JSON output:** Gemini receives *only* that JSON with explicit rules to refuse anything outside it (`store: false`).
3. **Post-generation numeric verifier:** `verifyNumericGrounding()` extracts every numeric token from the LLM's reply and rejects the answer if any number does not exist in `MatchFactsSnapshot`, falling back to deterministic handlers or refusal.

### Q3: What breaks first at 100,000 concurrent fans, and how would you scale it?
1. **First bottleneck — single-process WS memory, file descriptors & fan-out CPU:** Serializing and calling `ws.send()` inside one Node event loop across 100k sockets saturates CPU and memory (`~1–2 GB+` just for socket buffers) and hits single-node OS limits.
   - *Fix:* Horizontally scale stateless WS gateway nodes (e.g., 10–20 instances behind L4/L7 LB with `least_conn`), serialize each ball payload **once** into a shared buffer, and fan out via Redis Cluster / NATS / Kafka pub/sub (our `RedisBroker` is the first step!).
2. **Second bottleneck — DB replay storms after a network blip:** If 100k fans drop and reconnect with `since=<seq>` simultaneously, `SELECT * FROM balls WHERE seq > ?` hammers PostgreSQL.
   - *Fix:* Cache the last N balls (e.g., last 200 deliveries) in **Redis sorted set (`ZRANGEBYSCORE`)** at the edge so 99.9% of reconnect replays never touch Postgres, plus client-side jittered exponential backoff.
3. **Third bottleneck — chat & AI API throughput:**
   - *Fix:* Move chat rate limits from in-memory maps to Redis atomic counters/Lua sliding windows, queue commentary/summary jobs once per ball (deduplicated, never per fan!), and cache common `/ask` responses per `(matchId, lastSeq, normalizedQuestion)`.
4. **Fourth bottleneck — single Postgres write/read node:**
   - *Fix:* Read replicas for leaderboard/scorecard queries, materialized leaderboard snapshots in Redis (`ZREVRANGE`), and pre-computed JSON match snapshots pushed to CDN edge cache for passive viewers.
