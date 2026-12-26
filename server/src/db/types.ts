import type {
  BallRecord,
  ChatMessageRecord,
  InningsSummary,
  LeaderboardEntry,
  MatchHistoryRecord,
  MatchRecord,
  PredictionBucket,
  PredictionRecord,
  UserRecord,
  UserRole
} from "../types.js";

export class DuplicateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DuplicateError";
  }
}

export interface CreateUserInput {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
}

export interface CreatePredictionInput {
  id: string;
  matchId: string;
  loopNumber: number;
  userId: string;
  innings: number;
  over: number;
  bucket: PredictionBucket;
}

export interface CreateChatInput {
  id: string;
  matchId: string;
  userId: string;
  userName: string;
  text: string;
}

export interface MatchRepository {
  readonly driver: "sqlite" | "postgres";
  init(): Promise<void>;
  close(): Promise<void>;
  ping(): Promise<boolean>;

  // Users
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  createUser(input: CreateUserInput): Promise<UserRecord>;

  // Matches
  listMatches(): Promise<MatchRecord[]>;
  getMatch(id: string): Promise<MatchRecord | null>;
  upsertMatch(match: MatchRecord): Promise<void>;
  updateMatchState(
    id: string,
    patch: Partial<Pick<MatchRecord, "status" | "loopNumber" | "currentInnings" | "lastSeq" | "inningsSummaries" | "context">>
  ): Promise<MatchRecord>;

  // Balls
  insertBall(ball: BallRecord): Promise<BallRecord>;
  getBallsSince(matchId: string, sinceSeq: number): Promise<BallRecord[]>;
  getBallsForLoop(matchId: string, loopNumber: number): Promise<BallRecord[]>;
  updateBallCommentary(
    matchId: string,
    seq: number,
    commentary: string,
    source: "ai" | "fallback"
  ): Promise<void>;
  pruneOldLoops(matchId: string, keepFromLoop: number): Promise<void>;

  // Predictions & Leaderboard
  createPrediction(input: CreatePredictionInput): Promise<PredictionRecord>;
  getUserPredictions(matchId: string, userId: string, loopNumber: number): Promise<PredictionRecord[]>;
  getPendingPredictionsForOver(
    matchId: string,
    loopNumber: number,
    innings: number,
    over: number
  ): Promise<PredictionRecord[]>;
  scorePrediction(
    predictionId: string,
    actualRuns: number,
    actualBucket: PredictionBucket,
    pointsAwarded: number
  ): Promise<void>;
  getLeaderboard(matchId: string): Promise<LeaderboardEntry[]>;

  // Chat
  insertChatMessage(input: CreateChatInput): Promise<ChatMessageRecord>;
  getRecentChatMessages(matchId: string, limit?: number): Promise<ChatMessageRecord[]>;

  // Match History Archive (records every completed match + pre-seeded international archive)
  insertMatchHistory(record: MatchHistoryRecord): Promise<void>;
  listMatchHistory(filters?: { format?: string; category?: string; search?: string; limit?: number }): Promise<MatchHistoryRecord[]>;
  getMatchHistoryById(id: string): Promise<MatchHistoryRecord | null>;
}
