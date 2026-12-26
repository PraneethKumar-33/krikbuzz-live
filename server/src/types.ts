export type UserRole = "fan" | "admin";

export type GenderCategory = "men" | "women";

export type MatchFormat = "t20i" | "odi" | "test" | "ipl" | "bbl" | "sa20";

export type ExtraType = "wide" | "no_ball" | "bye" | "leg_bye" | null;

export type PredictionBucket = "0-5" | "6-10" | "11+";

export type MatchStatus =
  | "toss"
  | "team_declaration"
  | "live"
  | "innings_break"
  | "completed";

export interface PlayerProfile {
  name: string;
  role: "BAT" | "WK" | "AR" | "BOWL";
  isCaptain?: boolean;
  isWicketKeeper?: boolean;
  bowlingStyle?: string;
}

export interface TossInfo {
  winner: string;
  winnerShort: string;
  loser: string;
  loserShort: string;
  call: "Heads" | "Tails";
  decision: "bat" | "bowl";
  summary: string;
  decidedAt: string;
}

export interface WeatherInfo {
  condition: string;
  icon: "sun" | "cloud" | "moon" | "wind" | "haze";
  tempC: number;
  humidityPct: number;
  windKph: number;
  windDir: string;
  dewFactor: "Low" | "Moderate" | "High";
  pitchReport: string;
  source: "simulated";
}

export interface AttendanceInfo {
  venue: string;
  city: string;
  capacity: number;
  attendance: number;
  fillPercent: number;
}

export interface WinProbability {
  teamA: string;
  teamAShort: string;
  teamAPct: number;
  teamB: string;
  teamBShort: string;
  teamBPct: number;
  favored: string;
  favoredPct: number;
  note: string;
}

export interface MatchContext {
  category: GenderCategory;
  formatLabel: string;
  seriesLabel: string;
  venue: string;
  city: string;
  capacity: number;
  baseAttendance: number;
  toss: TossInfo;
  weather: WeatherInfo;
  battingFirstKey: "teamA" | "teamB";
  declaredAt: string;
  teamAXI: PlayerProfile[];
  teamBXI: PlayerProfile[];
}

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface InningsSummary {
  innings: number;
  battingTeam: string;
  score: number;
  wickets: number;
  overs: string;
  runRate: number;
  highlights: string[];
  source: "ai" | "fallback";
  createdAt: string;
}

export interface MatchRecord {
  id: string;
  title: string;
  shortTitle: string;
  venue: string;
  teamA: string;
  teamAShort: string;
  teamB: string;
  teamBShort: string;
  category: GenderCategory;
  format: MatchFormat;
  oversPerInnings: number;
  status: MatchStatus;
  loopNumber: number;
  currentInnings: number;
  lastSeq: number;
  inningsSummaries: InningsSummary[];
  context: MatchContext | null;
  updatedAt: string;
}

export interface BallRecord {
  id: string;
  matchId: string;
  loopNumber: number;
  seq: number;
  innings: number;
  over: number; // 1-based over number
  ballInOver: number; // 1..6 for legal balls (or current count for extra)
  isLegal: boolean;
  battingTeam: string;
  bowlingTeam: string;
  batter: string;
  nonStriker: string;
  bowler: string;
  runsOffBat: number;
  extraRuns: number;
  extraType: ExtraType;
  totalRuns: number;
  isWicket: boolean;
  wicketType: string | null;
  dismissedBatter: string | null;
  scoreAfter: number;
  wicketsAfter: number;
  legalBallsAfter: number;
  oversDisplay: string;
  runRate: number;
  commentary: string | null;
  commentarySource: "ai" | "fallback" | null;
  createdAt: string;
}

export interface PredictionRecord {
  id: string;
  matchId: string;
  loopNumber: number;
  userId: string;
  userName?: string;
  innings: number;
  over: number; // 1-based over number
  bucket: PredictionBucket;
  status: "pending" | "scored";
  actualRuns: number | null;
  actualBucket: PredictionBucket | null;
  pointsAwarded: number;
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  points: number;
  exactHits: number;
  closeHits: number;
  totalPredictions: number;
}

export interface ChatMessageRecord {
  id: string;
  matchId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface BatterStats {
  name: string;
  team: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  out: boolean;
  dismissal: string;
  onStrike: boolean;
}

export interface BowlerStats {
  name: string;
  team: string;
  legalBalls: number;
  overs: string;
  runs: number;
  wickets: number;
  economy: number;
  wides: number;
  noBalls: number;
}

export interface OverBreakdown {
  innings: number;
  over: number;
  runs: number;
  wickets: number;
  legalBalls: number;
  complete: boolean;
  bucket: PredictionBucket;
  bowler: string;
  balls: Array<{ seq: number; label: string; totalRuns: number; isWicket: boolean; isLegal: boolean }>;
}

export interface InningsScorecard {
  innings: number;
  battingTeam: string;
  bowlingTeam: string;
  runs: number;
  wickets: number;
  legalBalls: number;
  overs: string;
  runRate: number;
  extras: {
    total: number;
    wides: number;
    noBalls: number;
    byes: number;
    legByes: number;
  };
  batters: BatterStats[];
  bowlers: BowlerStats[];
  fallOfWickets: Array<{ wicket: number; score: number; over: string; batter: string }>;
  oversBreakdown: OverBreakdown[];
  currentStriker: string;
  currentNonStriker: string;
  currentBowler: string;
  completed: boolean;
}

export interface MatchScorecard {
  matchId: string;
  category: GenderCategory;
  loopNumber: number;
  status: MatchStatus;
  currentInnings: number;
  oversPerInnings: number;
  target: number | null;
  runsNeeded: number | null;
  ballsRemaining: number | null;
  requiredRunRate: number | null;
  resultText: string | null;
  runs: number;
  wickets: number;
  legalBalls: number;
  overs: string;
  runRate: number;
  currentOver: number;
  currentOverStarted: boolean;
  currentOverBalls: Array<{ seq: number; label: string; totalRuns: number; isWicket: boolean; isLegal: boolean }>;
  nextPredictableOver: { innings: number; over: number } | null;
  innings1: InningsScorecard;
  innings2: InningsScorecard | null;
  activeInnings: InningsScorecard;
  inningsSummaries: InningsSummary[];
  winProbability: WinProbability;
  attendance: AttendanceInfo | null;
  toss: TossInfo | null;
  weather: WeatherInfo | null;
  teamAXI: PlayerProfile[];
  teamBXI: PlayerProfile[];
  lastSeq: number;
}

export interface BallOverrideInput {
  runs?: number;
  wicket?: boolean;
  wicketType?: string;
  extra?: ExtraType;
  extraRuns?: number;
}

export interface HistoryInningsSummary {
  team: string;
  short: string;
  runs: number;
  wickets: number;
  overs: string;
  topBatters: Array<{ name: string; runs: number; balls: number; fours: number; sixes: number }>;
  topBowlers: Array<{ name: string; overs: string; runs: number; wickets: number }>;
}

export interface MatchHistoryRecord {
  id: string;
  matchId: string;
  loopNumber: number;
  title: string;
  shortTitle: string;
  seriesLabel: string;
  format: MatchFormat;
  category: GenderCategory;
  venue: string;
  teamA: string;
  teamAShort: string;
  teamB: string;
  teamBShort: string;
  tossSummary: string;
  resultText: string;
  winnerShort: string | null;
  playerOfMatch: string;
  playerOfMatchShort: string;
  attendance: number;
  capacity: number;
  weatherSummary: string;
  innings1: HistoryInningsSummary;
  innings2: HistoryInningsSummary | null;
  highlights: string[];
  source: "live_recorded" | "archive";
  playedAt: string;
}
