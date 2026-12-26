import pg from "pg";
import type {
  BallRecord,
  ChatMessageRecord,
  ExtraType,
  InningsSummary,
  LeaderboardEntry,
  MatchHistoryRecord,
  MatchRecord,
  PredictionBucket,
  PredictionRecord,
  UserRecord,
  UserRole
} from "../types.js";
import {
  DuplicateError,
  type CreateChatInput,
  type CreatePredictionInput,
  type CreateUserInput,
  type MatchRepository
} from "./types.js";

const { Pool } = pg;

function mapUser(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    name: String(row.name),
    role: row.role as UserRole,
    createdAt: new Date(String(row.created_at)).toISOString()
  };
}

function mapMatch(row: Record<string, unknown>): MatchRecord {
  let summaries: InningsSummary[] = [];
  if (typeof row.innings_summaries_json === "string") {
    try {
      summaries = JSON.parse(row.innings_summaries_json);
    } catch {
      summaries = [];
    }
  } else if (Array.isArray(row.innings_summaries_json)) {
    summaries = row.innings_summaries_json as InningsSummary[];
  }
  let context: MatchRecord["context"] = null;
  if (typeof row.context_json === "string" && row.context_json) {
    try {
      context = JSON.parse(row.context_json) as MatchRecord["context"];
    } catch {
      context = null;
    }
  }
  return {
    id: String(row.id),
    title: String(row.title),
    shortTitle: String(row.short_title),
    venue: String(row.venue),
    teamA: String(row.team_a),
    teamAShort: String(row.team_a_short),
    teamB: String(row.team_b),
    teamBShort: String(row.team_b_short),
    category: row.category === "women" ? "women" : "men",
    format: (row.format ? String(row.format) : "t20i") as MatchRecord["format"],
    oversPerInnings: Number(row.overs_per_innings),
    status: row.status as MatchRecord["status"],
    loopNumber: Number(row.loop_number),
    currentInnings: Number(row.current_innings),
    lastSeq: Number(row.last_seq),
    inningsSummaries: summaries,
    context,
    updatedAt: new Date(String(row.updated_at)).toISOString()
  };
}

function mapBall(row: Record<string, unknown>): BallRecord {
  return {
    id: String(row.id),
    matchId: String(row.match_id),
    loopNumber: Number(row.loop_number),
    seq: Number(row.seq),
    innings: Number(row.innings),
    over: Number(row.over_num),
    ballInOver: Number(row.ball_in_over),
    isLegal: Boolean(row.is_legal),
    battingTeam: String(row.batting_team),
    bowlingTeam: String(row.bowling_team),
    batter: String(row.batter),
    nonStriker: String(row.non_striker),
    bowler: String(row.bowler),
    runsOffBat: Number(row.runs_off_bat),
    extraRuns: Number(row.extra_runs),
    extraType: (row.extra_type ? String(row.extra_type) : null) as ExtraType,
    totalRuns: Number(row.total_runs),
    isWicket: Boolean(row.is_wicket),
    wicketType: row.wicket_type ? String(row.wicket_type) : null,
    dismissedBatter: row.dismissed_batter ? String(row.dismissed_batter) : null,
    scoreAfter: Number(row.score_after),
    wicketsAfter: Number(row.wickets_after),
    legalBallsAfter: Number(row.legal_balls_after),
    oversDisplay: String(row.overs_display),
    runRate: Number(row.run_rate),
    commentary: row.commentary !== null && row.commentary !== undefined ? String(row.commentary) : null,
    commentarySource: (row.commentary_source ? String(row.commentary_source) : null) as "ai" | "fallback" | null,
    createdAt: new Date(String(row.created_at)).toISOString()
  };
}

function mapPrediction(row: Record<string, unknown>): PredictionRecord {
  return {
    id: String(row.id),
    matchId: String(row.match_id),
    loopNumber: Number(row.loop_number),
    userId: String(row.user_id),
    userName: row.user_name ? String(row.user_name) : undefined,
    innings: Number(row.innings),
    over: Number(row.over_num),
    bucket: row.bucket as PredictionBucket,
    status: row.status as "pending" | "scored",
    actualRuns: row.actual_runs !== null && row.actual_runs !== undefined ? Number(row.actual_runs) : null,
    actualBucket: row.actual_bucket ? (row.actual_bucket as PredictionBucket) : null,
    pointsAwarded: Number(row.points_awarded),
    createdAt: new Date(String(row.created_at)).toISOString()
  };
}

export class PostgresRepository implements MatchRepository {
  readonly driver = "postgres" as const;
  private pool: pg.Pool;

  constructor(connectionString: string) {
    const needsSsl =
      !connectionString.includes("localhost") &&
      !connectionString.includes("127.0.0.1") &&
      !connectionString.includes("sslmode=disable");
    this.pool = new Pool({
      connectionString,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
      max: 15
    });
  }

  async init(): Promise<void> {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('fan', 'admin')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS matches (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        short_title TEXT NOT NULL,
        venue TEXT NOT NULL,
        team_a TEXT NOT NULL,
        team_a_short TEXT NOT NULL,
        team_b TEXT NOT NULL,
        team_b_short TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'men',
        format TEXT NOT NULL DEFAULT 't20i',
        overs_per_innings INTEGER NOT NULL,
        status TEXT NOT NULL,
        loop_number INTEGER NOT NULL DEFAULT 1,
        current_innings INTEGER NOT NULL DEFAULT 1,
        last_seq INTEGER NOT NULL DEFAULT 0,
        innings_summaries_json TEXT NOT NULL DEFAULT '[]',
        context_json TEXT,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS balls (
        id TEXT PRIMARY KEY,
        match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
        loop_number INTEGER NOT NULL,
        seq INTEGER NOT NULL,
        innings INTEGER NOT NULL,
        over_num INTEGER NOT NULL,
        ball_in_over INTEGER NOT NULL,
        is_legal BOOLEAN NOT NULL,
        batting_team TEXT NOT NULL,
        bowling_team TEXT NOT NULL,
        batter TEXT NOT NULL,
        non_striker TEXT NOT NULL,
        bowler TEXT NOT NULL,
        runs_off_bat INTEGER NOT NULL,
        extra_runs INTEGER NOT NULL,
        extra_type TEXT,
        total_runs INTEGER NOT NULL,
        is_wicket BOOLEAN NOT NULL,
        wicket_type TEXT,
        dismissed_batter TEXT,
        score_after INTEGER NOT NULL,
        wickets_after INTEGER NOT NULL,
        legal_balls_after INTEGER NOT NULL,
        overs_display TEXT NOT NULL,
        run_rate DOUBLE PRECISION NOT NULL,
        commentary TEXT,
        commentary_source TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(match_id, seq)
      );

      CREATE INDEX IF NOT EXISTS idx_balls_match_seq ON balls(match_id, seq);
      CREATE INDEX IF NOT EXISTS idx_balls_match_loop ON balls(match_id, loop_number, seq);

      CREATE TABLE IF NOT EXISTS predictions (
        id TEXT PRIMARY KEY,
        match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
        loop_number INTEGER NOT NULL,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        innings INTEGER NOT NULL,
        over_num INTEGER NOT NULL,
        bucket TEXT NOT NULL CHECK(bucket IN ('0-5', '6-10', '11+')),
        status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'scored')),
        actual_runs INTEGER,
        actual_bucket TEXT,
        points_awarded INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(match_id, loop_number, user_id, innings, over_num)
      );

      CREATE INDEX IF NOT EXISTS idx_predictions_lookup ON predictions(match_id, loop_number, innings, over_num, status);

      CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY,
        match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        user_name TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_chat_match_time ON chat_messages(match_id, created_at DESC);
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'men';
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS format TEXT NOT NULL DEFAULT 't20i';
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS context_json TEXT;

      CREATE TABLE IF NOT EXISTS match_history (
        id TEXT PRIMARY KEY,
        match_id TEXT NOT NULL,
        loop_number INTEGER NOT NULL DEFAULT 0,
        title TEXT NOT NULL,
        short_title TEXT NOT NULL,
        series_label TEXT NOT NULL,
        format TEXT NOT NULL,
        category TEXT NOT NULL,
        venue TEXT NOT NULL,
        team_a TEXT NOT NULL,
        team_a_short TEXT NOT NULL,
        team_b TEXT NOT NULL,
        team_b_short TEXT NOT NULL,
        toss_summary TEXT NOT NULL,
        result_text TEXT NOT NULL,
        winner_short TEXT,
        player_of_match TEXT NOT NULL,
        player_of_match_short TEXT NOT NULL,
        attendance INTEGER NOT NULL DEFAULT 0,
        capacity INTEGER NOT NULL DEFAULT 0,
        weather_summary TEXT NOT NULL DEFAULT '',
        payload_json TEXT NOT NULL,
        source TEXT NOT NULL DEFAULT 'live_recorded',
        played_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_history_played_at ON match_history(played_at DESC);
    `);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  async ping(): Promise<boolean> {
    try {
      const res = await this.pool.query("SELECT 1 AS ok");
      return res.rows[0]?.ok === 1;
    } catch {
      return false;
    }
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const res = await this.pool.query("SELECT * FROM users WHERE email = $1", [email.toLowerCase()]);
    return res.rows[0] ? mapUser(res.rows[0]) : null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    const res = await this.pool.query("SELECT * FROM users WHERE id = $1", [id]);
    return res.rows[0] ? mapUser(res.rows[0]) : null;
  }

  async createUser(input: CreateUserInput): Promise<UserRecord> {
    const createdAt = new Date().toISOString();
    try {
      await this.pool.query(
        "INSERT INTO users (id, email, password_hash, name, role, created_at) VALUES ($1, $2, $3, $4, $5, $6)",
        [input.id, input.email.toLowerCase(), input.passwordHash, input.name, input.role, createdAt]
      );
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "23505") {
        throw new DuplicateError("An account with this email already exists.");
      }
      throw err;
    }
    return {
      id: input.id,
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      name: input.name,
      role: input.role,
      createdAt
    };
  }

  async listMatches(): Promise<MatchRecord[]> {
    const res = await this.pool.query("SELECT * FROM matches ORDER BY id ASC");
    return res.rows.map(mapMatch);
  }

  async getMatch(id: string): Promise<MatchRecord | null> {
    const res = await this.pool.query("SELECT * FROM matches WHERE id = $1", [id]);
    return res.rows[0] ? mapMatch(res.rows[0]) : null;
  }

  async upsertMatch(match: MatchRecord): Promise<void> {
    await this.pool.query(
      `INSERT INTO matches (
        id, title, short_title, venue, team_a, team_a_short, team_b, team_b_short, category, format,
        overs_per_innings, status, loop_number, current_innings, last_seq, innings_summaries_json, context_json, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
      ON CONFLICT(id) DO UPDATE SET
        title = EXCLUDED.title,
        short_title = EXCLUDED.short_title,
        venue = EXCLUDED.venue,
        team_a = EXCLUDED.team_a,
        team_a_short = EXCLUDED.team_a_short,
        team_b = EXCLUDED.team_b,
        team_b_short = EXCLUDED.team_b_short,
        category = EXCLUDED.category,
        format = EXCLUDED.format,
        overs_per_innings = EXCLUDED.overs_per_innings,
        context_json = COALESCE(EXCLUDED.context_json, matches.context_json),
        updated_at = EXCLUDED.updated_at`,
      [
        match.id,
        match.title,
        match.shortTitle,
        match.venue,
        match.teamA,
        match.teamAShort,
        match.teamB,
        match.teamBShort,
        match.category,
        match.format,
        match.oversPerInnings,
        match.status,
        match.loopNumber,
        match.currentInnings,
        match.lastSeq,
        JSON.stringify(match.inningsSummaries),
        match.context ? JSON.stringify(match.context) : null,
        match.updatedAt
      ]
    );
  }

  async updateMatchState(
    id: string,
    patch: Partial<Pick<MatchRecord, "status" | "loopNumber" | "currentInnings" | "lastSeq" | "inningsSummaries" | "context">>
  ): Promise<MatchRecord> {
    const current = await this.getMatch(id);
    if (!current) throw new Error(`Match not found: ${id}`);
    const next: MatchRecord = {
      ...current,
      status: patch.status ?? current.status,
      loopNumber: patch.loopNumber ?? current.loopNumber,
      currentInnings: patch.currentInnings ?? current.currentInnings,
      lastSeq: patch.lastSeq ?? current.lastSeq,
      inningsSummaries: patch.inningsSummaries ?? current.inningsSummaries,
      context: patch.context !== undefined ? patch.context : current.context,
      updatedAt: new Date().toISOString()
    };
    await this.pool.query(
      `UPDATE matches
       SET status=$1, loop_number=$2, current_innings=$3, last_seq=$4, innings_summaries_json=$5, context_json=$6, updated_at=$7
       WHERE id=$8`,
      [
        next.status,
        next.loopNumber,
        next.currentInnings,
        next.lastSeq,
        JSON.stringify(next.inningsSummaries),
        next.context ? JSON.stringify(next.context) : null,
        next.updatedAt,
        id
      ]
    );
    return next;
  }

  async insertBall(ball: BallRecord): Promise<BallRecord> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO balls (
          id, match_id, loop_number, seq, innings, over_num, ball_in_over, is_legal,
          batting_team, bowling_team, batter, non_striker, bowler,
          runs_off_bat, extra_runs, extra_type, total_runs,
          is_wicket, wicket_type, dismissed_batter,
          score_after, wickets_after, legal_balls_after, overs_display, run_rate,
          commentary, commentary_source, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28)`,
        [
          ball.id,
          ball.matchId,
          ball.loopNumber,
          ball.seq,
          ball.innings,
          ball.over,
          ball.ballInOver,
          ball.isLegal,
          ball.battingTeam,
          ball.bowlingTeam,
          ball.batter,
          ball.nonStriker,
          ball.bowler,
          ball.runsOffBat,
          ball.extraRuns,
          ball.extraType,
          ball.totalRuns,
          ball.isWicket,
          ball.wicketType,
          ball.dismissedBatter,
          ball.scoreAfter,
          ball.wicketsAfter,
          ball.legalBallsAfter,
          ball.oversDisplay,
          ball.runRate,
          ball.commentary,
          ball.commentarySource,
          ball.createdAt
        ]
      );
      await client.query(
        "UPDATE matches SET last_seq = $1, updated_at = $2 WHERE id = $3",
        [ball.seq, ball.createdAt, ball.matchId]
      );
      await client.query("COMMIT");
      return ball;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async getBallsSince(matchId: string, sinceSeq: number): Promise<BallRecord[]> {
    const res = await this.pool.query(
      "SELECT * FROM balls WHERE match_id = $1 AND seq > $2 ORDER BY seq ASC",
      [matchId, sinceSeq]
    );
    return res.rows.map(mapBall);
  }

  async getBallsForLoop(matchId: string, loopNumber: number): Promise<BallRecord[]> {
    const res = await this.pool.query(
      "SELECT * FROM balls WHERE match_id = $1 AND loop_number = $2 ORDER BY seq ASC",
      [matchId, loopNumber]
    );
    return res.rows.map(mapBall);
  }

  async updateBallCommentary(
    matchId: string,
    seq: number,
    commentary: string,
    source: "ai" | "fallback"
  ): Promise<void> {
    await this.pool.query(
      "UPDATE balls SET commentary = $1, commentary_source = $2 WHERE match_id = $3 AND seq = $4",
      [commentary, source, matchId, seq]
    );
  }

  async pruneOldLoops(matchId: string, keepFromLoop: number): Promise<void> {
    await this.pool.query(
      "DELETE FROM balls WHERE match_id = $1 AND loop_number < $2",
      [matchId, keepFromLoop]
    );
  }

  async createPrediction(input: CreatePredictionInput): Promise<PredictionRecord> {
    const createdAt = new Date().toISOString();
    try {
      await this.pool.query(
        `INSERT INTO predictions (
          id, match_id, loop_number, user_id, innings, over_num, bucket, status, points_awarded, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,'pending',0,$8)`,
        [
          input.id,
          input.matchId,
          input.loopNumber,
          input.userId,
          input.innings,
          input.over,
          input.bucket,
          createdAt
        ]
      );
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "23505") {
        throw new DuplicateError(
          `You already predicted over ${input.over} of innings ${input.innings}.`
        );
      }
      throw err;
    }
    return {
      id: input.id,
      matchId: input.matchId,
      loopNumber: input.loopNumber,
      userId: input.userId,
      innings: input.innings,
      over: input.over,
      bucket: input.bucket,
      status: "pending",
      actualRuns: null,
      actualBucket: null,
      pointsAwarded: 0,
      createdAt
    };
  }

  async getUserPredictions(
    matchId: string,
    userId: string,
    loopNumber: number
  ): Promise<PredictionRecord[]> {
    const res = await this.pool.query(
      `SELECT * FROM predictions
       WHERE match_id = $1 AND user_id = $2 AND loop_number = $3
       ORDER BY innings ASC, over_num ASC`,
      [matchId, userId, loopNumber]
    );
    return res.rows.map(mapPrediction);
  }

  async getPendingPredictionsForOver(
    matchId: string,
    loopNumber: number,
    innings: number,
    over: number
  ): Promise<PredictionRecord[]> {
    const res = await this.pool.query(
      `SELECT * FROM predictions
       WHERE match_id = $1 AND loop_number = $2 AND innings = $3 AND over_num = $4 AND status = 'pending'`,
      [matchId, loopNumber, innings, over]
    );
    return res.rows.map(mapPrediction);
  }

  async scorePrediction(
    predictionId: string,
    actualRuns: number,
    actualBucket: PredictionBucket,
    pointsAwarded: number
  ): Promise<void> {
    await this.pool.query(
      `UPDATE predictions
       SET status = 'scored', actual_runs = $1, actual_bucket = $2, points_awarded = $3
       WHERE id = $4`,
      [actualRuns, actualBucket, pointsAwarded, predictionId]
    );
  }

  async getLeaderboard(matchId: string): Promise<LeaderboardEntry[]> {
    const res = await this.pool.query(
      `SELECT
         u.id AS user_id,
         u.name AS name,
         COALESCE(SUM(p.points_awarded), 0) AS points,
         COALESCE(SUM(CASE WHEN p.points_awarded = 10 THEN 1 ELSE 0 END), 0) AS exact_hits,
         COALESCE(SUM(CASE WHEN p.points_awarded = 3 THEN 1 ELSE 0 END), 0) AS close_hits,
         COUNT(p.id) AS total_predictions
       FROM predictions p
       JOIN users u ON u.id = p.user_id
       WHERE p.match_id = $1
       GROUP BY u.id, u.name
       ORDER BY points DESC, exact_hits DESC, close_hits DESC, u.name ASC
       LIMIT 100`,
      [matchId]
    );
    return res.rows.map((r, idx) => ({
      rank: idx + 1,
      userId: String(r.user_id),
      name: String(r.name),
      points: Number(r.points),
      exactHits: Number(r.exact_hits),
      closeHits: Number(r.close_hits),
      totalPredictions: Number(r.total_predictions)
    }));
  }

  async insertChatMessage(input: CreateChatInput): Promise<ChatMessageRecord> {
    const createdAt = new Date().toISOString();
    await this.pool.query(
      `INSERT INTO chat_messages (id, match_id, user_id, user_name, text, created_at)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [input.id, input.matchId, input.userId, input.userName, input.text, createdAt]
    );
    return {
      id: input.id,
      matchId: input.matchId,
      userId: input.userId,
      userName: input.userName,
      text: input.text,
      createdAt
    };
  }

  async getRecentChatMessages(matchId: string, limit = 50): Promise<ChatMessageRecord[]> {
    const res = await this.pool.query(
      `SELECT * FROM chat_messages
       WHERE match_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [matchId, limit]
    );
    return res.rows.reverse().map((r) => ({
      id: String(r.id),
      matchId: String(r.match_id),
      userId: String(r.user_id),
      userName: String(r.user_name),
      text: String(r.text),
      createdAt: new Date(String(r.created_at)).toISOString()
    }));
  }

  async insertMatchHistory(record: MatchHistoryRecord): Promise<void> {
    await this.pool.query(
      `INSERT INTO match_history (
        id, match_id, loop_number, title, short_title, series_label, format, category, venue,
        team_a, team_a_short, team_b, team_b_short, toss_summary, result_text, winner_short,
        player_of_match, player_of_match_short, attendance, capacity, weather_summary,
        payload_json, source, played_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
      ON CONFLICT(id) DO NOTHING`,
      [
        record.id,
        record.matchId,
        record.loopNumber,
        record.title,
        record.shortTitle,
        record.seriesLabel,
        record.format,
        record.category,
        record.venue,
        record.teamA,
        record.teamAShort,
        record.teamB,
        record.teamBShort,
        record.tossSummary,
        record.resultText,
        record.winnerShort,
        record.playerOfMatch,
        record.playerOfMatchShort,
        record.attendance,
        record.capacity,
        record.weatherSummary,
        JSON.stringify(record),
        record.source,
        record.playedAt
      ]
    );
  }

  async listMatchHistory(filters?: {
    format?: string;
    category?: string;
    search?: string;
    limit?: number;
  }): Promise<MatchHistoryRecord[]> {
    const clauses: string[] = [];
    const params: Array<string | number> = [];

    if (filters?.format && filters.format !== "all") {
      if (filters.format === "live_recorded" || filters.format === "archive") {
        params.push(filters.format);
        clauses.push(`source = $${params.length}`);
      } else {
        params.push(filters.format);
        clauses.push(`format = $${params.length}`);
      }
    }
    if (filters?.category && (filters.category === "men" || filters.category === "women")) {
      params.push(filters.category);
      clauses.push(`category = $${params.length}`);
    }
    if (filters?.search && filters.search.trim()) {
      params.push(`%${filters.search.trim().toLowerCase()}%`);
      const p = `$${params.length}`;
      clauses.push(
        `(LOWER(title) LIKE ${p} OR LOWER(series_label) LIKE ${p} OR LOWER(venue) LIKE ${p} OR LOWER(player_of_match) LIKE ${p})`
      );
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const limit = Math.min(200, Math.max(1, filters?.limit ?? 100));
    params.push(limit);

    const res = await this.pool.query(
      `SELECT payload_json FROM match_history ${where} ORDER BY played_at DESC LIMIT $${params.length}`,
      params
    );
    return res.rows.map((r) => JSON.parse(String(r.payload_json)) as MatchHistoryRecord);
  }

  async getMatchHistoryById(id: string): Promise<MatchHistoryRecord | null> {
    const res = await this.pool.query("SELECT payload_json FROM match_history WHERE id = $1", [id]);
    return res.rows[0] ? (JSON.parse(String(res.rows[0].payload_json)) as MatchHistoryRecord) : null;
  }
}
