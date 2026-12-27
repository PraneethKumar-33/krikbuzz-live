export interface WtcSeasonRow {
  rank: number;
  team: string;
  short: string;
  matches: number;
  won: number;
  lost: number;
  drawn: number;
  points: number;
  pct: number;
  tag?: "C" | "R" | "Q";
}

export interface WtcCycleData {
  id: string;
  label: string;
  status: "completed" | "live";
  champion?: string;
  championShort?: string;
  runnerUp?: string;
  runnerUpShort?: string;
  finalSummary: string;
  rows: WtcSeasonRow[];
}

export interface WtcChampionRecord {
  cycle: string;
  champion: string;
  championShort: string;
  runnerUp: string;
  runnerUpShort: string;
  summary: string;
}

export interface LeagueSeasonRow {
  rank: number;
  team: string;
  short: string;
  matches: number;
  won: number;
  lost: number;
  nr: number;
  bp?: number;
  points: number;
  nrr: string;
  qualified?: boolean;
  tag?: "C" | "R" | "Q";
}

export interface LeagueSeasonData {
  id: string;
  label: string;
  champion: string;
  championShort: string;
  runnerUp: string;
  runnerUpShort: string;
  finalSummary: string;
  rows: LeagueSeasonRow[];
}

export interface LeagueChampionRecord {
  seasonId: string;
  label: string;
  yearText: string;
  champion: string;
  championShort: string;
  runnerUp: string;
  runnerUpShort: string;
}

/**
 * ICC World Test Championship cycles (2019–2027).
 * 2025–27 reflects standings as of December 2026 (in progress).
 * 2019–21, 2021–23, 2023–25 are official completed final standings.
 */
export const WTC_CYCLES: Record<string, WtcCycleData> = {
  "2025-27": {
    id: "2025-27",
    label: "WTC 2025–27 (Live)",
    status: "live",
    finalSummary: "Cycle in progress · Dec 2026 snapshot · Top 2 qualify for Lord's Final (2027)",
    rows: [
      { rank: 1, team: "South Africa", short: "SA", matches: 10, won: 7, lost: 3, drawn: 0, points: 84, pct: 70.00, tag: "Q" },
      { rank: 2, team: "New Zealand", short: "NZ", matches: 10, won: 5, lost: 1, drawn: 4, points: 76, pct: 63.33, tag: "Q" },
      { rank: 3, team: "Australia", short: "AUS", matches: 15, won: 9, lost: 5, drawn: 1, points: 112, pct: 62.22 },
      { rank: 4, team: "India", short: "IND", matches: 13, won: 5, lost: 4, drawn: 4, points: 76, pct: 48.72 },
      { rank: 5, team: "England", short: "ENG", matches: 17, won: 8, lost: 8, drawn: 1, points: 86, pct: 42.16 },
      { rank: 6, team: "Bangladesh", short: "BAN", matches: 10, won: 3, lost: 5, drawn: 2, points: 44, pct: 36.67 },
      { rank: 7, team: "West Indies", short: "WI", matches: 14, won: 3, lost: 8, drawn: 3, points: 46, pct: 27.38 },
      { rank: 8, team: "Sri Lanka", short: "SL", matches: 8, won: 1, lost: 3, drawn: 4, points: 13, pct: 13.54 },
      { rank: 9, team: "Pakistan", short: "PAK", matches: 11, won: 3, lost: 7, drawn: 1, points: 16, pct: 12.12 }
    ]
  },
  "2023-25": {
    id: "2023-25",
    label: "WTC 2023–25",
    status: "completed",
    champion: "South Africa",
    championShort: "SA",
    runnerUp: "Australia",
    runnerUpShort: "AUS",
    finalSummary: "South Africa beat Australia by 5 wickets at Lord's to win maiden WTC title",
    rows: [
      { rank: 1, team: "South Africa", short: "SA", matches: 12, won: 8, lost: 3, drawn: 1, points: 100, pct: 69.44, tag: "C" },
      { rank: 2, team: "Australia", short: "AUS", matches: 19, won: 13, lost: 5, drawn: 1, points: 154, pct: 67.54, tag: "R" },
      { rank: 3, team: "India", short: "IND", matches: 19, won: 9, lost: 9, drawn: 1, points: 114, pct: 50.00 },
      { rank: 4, team: "New Zealand", short: "NZ", matches: 14, won: 6, lost: 8, drawn: 0, points: 81, pct: 48.21 },
      { rank: 5, team: "England", short: "ENG", matches: 22, won: 11, lost: 10, drawn: 1, points: 114, pct: 43.18 },
      { rank: 6, team: "Sri Lanka", short: "SL", matches: 13, won: 5, lost: 8, drawn: 0, points: 60, pct: 38.46 },
      { rank: 7, team: "Bangladesh", short: "BAN", matches: 12, won: 4, lost: 8, drawn: 0, points: 45, pct: 31.25 },
      { rank: 8, team: "West Indies", short: "WI", matches: 13, won: 3, lost: 8, drawn: 2, points: 44, pct: 28.21 },
      { rank: 9, team: "Pakistan", short: "PAK", matches: 14, won: 5, lost: 9, drawn: 0, points: 47, pct: 27.98 }
    ]
  },
  "2021-23": {
    id: "2021-23",
    label: "WTC 2021–23",
    status: "completed",
    champion: "Australia",
    championShort: "AUS",
    runnerUp: "India",
    runnerUpShort: "IND",
    finalSummary: "Australia defeated India at The Oval to lift the 2021–23 WTC mace",
    rows: [
      { rank: 1, team: "Australia", short: "AUS", matches: 19, won: 11, lost: 3, drawn: 5, points: 152, pct: 66.67, tag: "C" },
      { rank: 2, team: "India", short: "IND", matches: 18, won: 10, lost: 5, drawn: 3, points: 127, pct: 58.80, tag: "R" },
      { rank: 3, team: "South Africa", short: "SA", matches: 15, won: 8, lost: 6, drawn: 1, points: 100, pct: 55.56 },
      { rank: 4, team: "England", short: "ENG", matches: 22, won: 10, lost: 8, drawn: 4, points: 124, pct: 46.97 },
      { rank: 5, team: "Sri Lanka", short: "SL", matches: 12, won: 5, lost: 6, drawn: 1, points: 64, pct: 44.44 },
      { rank: 6, team: "New Zealand", short: "NZ", matches: 13, won: 4, lost: 6, drawn: 3, points: 60, pct: 38.46 },
      { rank: 7, team: "Pakistan", short: "PAK", matches: 14, won: 4, lost: 6, drawn: 4, points: 64, pct: 38.10 },
      { rank: 8, team: "West Indies", short: "WI", matches: 13, won: 4, lost: 7, drawn: 2, points: 54, pct: 34.62 },
      { rank: 9, team: "Bangladesh", short: "BAN", matches: 12, won: 1, lost: 10, drawn: 1, points: 16, pct: 11.11 }
    ]
  },
  "2019-21": {
    id: "2019-21",
    label: "WTC 2019–21",
    status: "completed",
    champion: "New Zealand",
    championShort: "NZ",
    runnerUp: "India",
    runnerUpShort: "IND",
    finalSummary: "New Zealand beat India by 8 wickets in Southampton (inaugural WTC Final)",
    rows: [
      { rank: 1, team: "India", short: "IND", matches: 17, won: 12, lost: 4, drawn: 1, points: 520, pct: 72.20, tag: "R" },
      { rank: 2, team: "New Zealand", short: "NZ", matches: 11, won: 7, lost: 4, drawn: 0, points: 420, pct: 70.00, tag: "C" },
      { rank: 3, team: "Australia", short: "AUS", matches: 14, won: 8, lost: 4, drawn: 2, points: 332, pct: 69.20 },
      { rank: 4, team: "England", short: "ENG", matches: 21, won: 11, lost: 7, drawn: 3, points: 442, pct: 61.40 },
      { rank: 5, team: "Pakistan", short: "PAK", matches: 12, won: 4, lost: 5, drawn: 3, points: 286, pct: 43.30 },
      { rank: 6, team: "West Indies", short: "WI", matches: 13, won: 3, lost: 8, drawn: 2, points: 200, pct: 33.30 },
      { rank: 7, team: "South Africa", short: "SA", matches: 13, won: 5, lost: 8, drawn: 0, points: 264, pct: 30.00 },
      { rank: 8, team: "Sri Lanka", short: "SL", matches: 12, won: 2, lost: 6, drawn: 4, points: 200, pct: 16.70 },
      { rank: 9, team: "Bangladesh", short: "BAN", matches: 7, won: 0, lost: 6, drawn: 1, points: 20, pct: 0.00 }
    ]
  }
};

export const WTC_CYCLE_IDS = ["2025-27", "2023-25", "2021-23", "2019-21"];

export const WTC_CHAMPIONS: WtcChampionRecord[] = [
  { cycle: "2023-25", champion: "South Africa", championShort: "SA", runnerUp: "Australia", runnerUpShort: "AUS", summary: "Won by 5 wickets · Lord's" },
  { cycle: "2021-23", champion: "Australia", championShort: "AUS", runnerUp: "India", runnerUpShort: "IND", summary: "Won by 209 runs · The Oval" },
  { cycle: "2019-21", champion: "New Zealand", championShort: "NZ", runnerUp: "India", runnerUpShort: "IND", summary: "Won by 8 wickets · Southampton" }
];

/**
 * Verified KFC Big Bash League final league-stage tables (BBL|12–BBL|15).
 */
export const BBL_SEASONS: Record<string, LeagueSeasonData> = {
  "2025-26": {
    id: "2025-26",
    label: "BBL|15 (2025–26)",
    champion: "Perth Scorchers",
    championShort: "SCO",
    runnerUp: "Sydney Sixers",
    runnerUpShort: "SIX",
    finalSummary: "Scorchers beat Sixers by 6 wickets (25 Jan 2026) — record 6th BBL title",
    rows: [
      { rank: 1, team: "Perth Scorchers", short: "SCO", matches: 10, won: 7, lost: 3, nr: 0, points: 14, nrr: "+1.363", qualified: true, tag: "C" },
      { rank: 2, team: "Sydney Sixers", short: "SIX", matches: 10, won: 6, lost: 3, nr: 1, points: 13, nrr: "+0.605", qualified: true, tag: "R" },
      { rank: 3, team: "Hobart Hurricanes", short: "HUR", matches: 10, won: 6, lost: 3, nr: 1, points: 13, nrr: "+0.331", qualified: true, tag: "Q" },
      { rank: 4, team: "Melbourne Stars", short: "STA", matches: 10, won: 6, lost: 4, nr: 0, points: 12, nrr: "+0.759", qualified: true, tag: "Q" },
      { rank: 5, team: "Brisbane Heat", short: "HEA", matches: 10, won: 5, lost: 5, nr: 0, points: 10, nrr: "-0.431" },
      { rank: 6, team: "Adelaide Strikers", short: "STR", matches: 10, won: 4, lost: 6, nr: 0, points: 8, nrr: "-0.231" },
      { rank: 7, team: "Melbourne Renegades", short: "REN", matches: 10, won: 3, lost: 7, nr: 0, points: 6, nrr: "-1.202" },
      { rank: 8, team: "Sydney Thunder", short: "THU", matches: 10, won: 2, lost: 8, nr: 0, points: 4, nrr: "-1.212" }
    ]
  },
  "2024-25": {
    id: "2024-25",
    label: "BBL|14 (2024–25)",
    champion: "Hobart Hurricanes",
    championShort: "HUR",
    runnerUp: "Sydney Thunder",
    runnerUpShort: "THU",
    finalSummary: "Hurricanes beat Thunder by 7 wickets (27 Jan 2025) for their maiden title",
    rows: [
      { rank: 1, team: "Hobart Hurricanes", short: "HUR", matches: 10, won: 7, lost: 2, nr: 1, points: 15, nrr: "-0.120", qualified: true, tag: "C" },
      { rank: 2, team: "Sydney Sixers", short: "SIX", matches: 10, won: 6, lost: 2, nr: 2, points: 14, nrr: "+0.156", qualified: true, tag: "Q" },
      { rank: 3, team: "Sydney Thunder", short: "THU", matches: 10, won: 5, lost: 3, nr: 2, points: 12, nrr: "+0.340", qualified: true, tag: "R" },
      { rank: 4, team: "Melbourne Stars", short: "STA", matches: 10, won: 5, lost: 5, nr: 0, points: 10, nrr: "+0.135", qualified: true, tag: "Q" },
      { rank: 5, team: "Perth Scorchers", short: "SCO", matches: 10, won: 4, lost: 6, nr: 0, points: 8, nrr: "+0.219" },
      { rank: 6, team: "Melbourne Renegades", short: "REN", matches: 10, won: 4, lost: 6, nr: 0, points: 8, nrr: "+0.139" },
      { rank: 7, team: "Brisbane Heat", short: "HEA", matches: 10, won: 3, lost: 6, nr: 1, points: 7, nrr: "-0.831" },
      { rank: 8, team: "Adelaide Strikers", short: "STR", matches: 10, won: 3, lost: 7, nr: 0, points: 6, nrr: "-0.122" }
    ]
  },
  "2023-24": {
    id: "2023-24",
    label: "BBL|13 (2023–24)",
    champion: "Brisbane Heat",
    championShort: "HEA",
    runnerUp: "Sydney Sixers",
    runnerUpShort: "SIX",
    finalSummary: "Brisbane Heat beat Sydney Sixers by 54 runs to claim their 2nd BBL crown",
    rows: [
      { rank: 1, team: "Brisbane Heat", short: "HEA", matches: 10, won: 7, lost: 1, nr: 2, points: 16, nrr: "+0.972", qualified: true, tag: "C" },
      { rank: 2, team: "Sydney Sixers", short: "SIX", matches: 10, won: 6, lost: 2, nr: 2, points: 14, nrr: "+0.339", qualified: true, tag: "R" },
      { rank: 3, team: "Perth Scorchers", short: "SCO", matches: 10, won: 6, lost: 3, nr: 1, points: 13, nrr: "+0.725", qualified: true, tag: "Q" },
      { rank: 4, team: "Adelaide Strikers", short: "STR", matches: 10, won: 5, lost: 4, nr: 1, points: 11, nrr: "+0.331", qualified: true, tag: "Q" },
      { rank: 5, team: "Hobart Hurricanes", short: "HUR", matches: 10, won: 4, lost: 6, nr: 0, points: 8, nrr: "-0.268" },
      { rank: 6, team: "Melbourne Stars", short: "STA", matches: 10, won: 4, lost: 6, nr: 0, points: 8, nrr: "-1.051" },
      { rank: 7, team: "Melbourne Renegades", short: "REN", matches: 10, won: 2, lost: 6, nr: 2, points: 6, nrr: "-0.288" },
      { rank: 8, team: "Sydney Thunder", short: "THU", matches: 10, won: 1, lost: 7, nr: 2, points: 4, nrr: "-0.652" }
    ]
  },
  "2022-23": {
    id: "2022-23",
    label: "BBL|12 (2022–23)",
    champion: "Perth Scorchers",
    championShort: "SCO",
    runnerUp: "Brisbane Heat",
    runnerUpShort: "HEA",
    finalSummary: "Scorchers beat Heat by 5 wickets to lift their 5th Big Bash title",
    rows: [
      { rank: 1, team: "Perth Scorchers", short: "SCO", matches: 14, won: 11, lost: 3, nr: 0, points: 22, nrr: "+1.205", qualified: true, tag: "C" },
      { rank: 2, team: "Sydney Sixers", short: "SIX", matches: 14, won: 10, lost: 3, nr: 1, points: 21, nrr: "+0.875", qualified: true, tag: "Q" },
      { rank: 3, team: "Melbourne Renegades", short: "REN", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "-0.027", qualified: true, tag: "Q" },
      { rank: 4, team: "Sydney Thunder", short: "THU", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "-0.742", qualified: true, tag: "Q" },
      { rank: 5, team: "Brisbane Heat", short: "HEA", matches: 14, won: 6, lost: 7, nr: 1, points: 13, nrr: "-0.483", qualified: true, tag: "R" },
      { rank: 6, team: "Hobart Hurricanes", short: "HUR", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.340" },
      { rank: 7, team: "Adelaide Strikers", short: "STR", matches: 14, won: 5, lost: 9, nr: 0, points: 10, nrr: "-0.151" },
      { rank: 8, team: "Melbourne Stars", short: "STA", matches: 14, won: 3, lost: 11, nr: 0, points: 6, nrr: "-0.287" }
    ]
  }
};

export const BBL_SEASON_IDS = ["2025-26", "2024-25", "2023-24", "2022-23"];

export const BBL_CHAMPIONS: LeagueChampionRecord[] = [
  { seasonId: "2025-26", label: "BBL|15", yearText: "2025–26", champion: "Perth Scorchers", championShort: "SCO", runnerUp: "Sydney Sixers", runnerUpShort: "SIX" },
  { seasonId: "2024-25", label: "BBL|14", yearText: "2024–25", champion: "Hobart Hurricanes", championShort: "HUR", runnerUp: "Sydney Thunder", runnerUpShort: "THU" },
  { seasonId: "2023-24", label: "BBL|13", yearText: "2023–24", champion: "Brisbane Heat", championShort: "HEA", runnerUp: "Sydney Sixers", runnerUpShort: "SIX" },
  { seasonId: "2022-23", label: "BBL|12", yearText: "2022–23", champion: "Perth Scorchers", championShort: "SCO", runnerUp: "Brisbane Heat", runnerUpShort: "HEA" },
  { seasonId: "2021-22", label: "BBL|11", yearText: "2021–22", champion: "Perth Scorchers", championShort: "SCO", runnerUp: "Sydney Sixers", runnerUpShort: "SIX" },
  { seasonId: "2020-21", label: "BBL|10", yearText: "2020–21", champion: "Sydney Sixers", championShort: "SIX", runnerUp: "Perth Scorchers", runnerUpShort: "SCO" },
  { seasonId: "2019-20", label: "BBL|09", yearText: "2019–20", champion: "Sydney Sixers", championShort: "SIX", runnerUp: "Melbourne Stars", runnerUpShort: "STA" },
  { seasonId: "2018-19", label: "BBL|08", yearText: "2018–19", champion: "Melbourne Renegades", championShort: "REN", runnerUp: "Melbourne Stars", runnerUpShort: "STA" },
  { seasonId: "2017-18", label: "BBL|07", yearText: "2017–18", champion: "Adelaide Strikers", championShort: "STR", runnerUp: "Hobart Hurricanes", runnerUpShort: "HUR" },
  { seasonId: "2016-17", label: "BBL|06", yearText: "2016–17", champion: "Perth Scorchers", championShort: "SCO", runnerUp: "Sydney Sixers", runnerUpShort: "SIX" },
  { seasonId: "2015-16", label: "BBL|05", yearText: "2015–16", champion: "Sydney Thunder", championShort: "THU", runnerUp: "Melbourne Stars", runnerUpShort: "STA" },
  { seasonId: "2014-15", label: "BBL|04", yearText: "2014–15", champion: "Perth Scorchers", championShort: "SCO", runnerUp: "Sydney Sixers", runnerUpShort: "SIX" },
  { seasonId: "2013-14", label: "BBL|03", yearText: "2013–14", champion: "Perth Scorchers", championShort: "SCO", runnerUp: "Hobart Hurricanes", runnerUpShort: "HUR" },
  { seasonId: "2012-13", label: "BBL|02", yearText: "2012–13", champion: "Brisbane Heat", championShort: "HEA", runnerUp: "Perth Scorchers", runnerUpShort: "SCO" },
  { seasonId: "2011-12", label: "BBL|01", yearText: "2011–12", champion: "Sydney Sixers", championShort: "SIX", runnerUp: "Perth Scorchers", runnerUpShort: "SCO" }
];

/**
 * Verified Betway SA20 final league-stage tables (all 4 seasons: 2023–2026).
 */
export const SA20_SEASONS: Record<string, LeagueSeasonData> = {
  "2026": {
    id: "2026",
    label: "SA20 2026 (S4)",
    champion: "Sunrisers Eastern Cape",
    championShort: "SEC",
    runnerUp: "Pretoria Capitals",
    runnerUpShort: "PC",
    finalSummary: "SEC beat PC by 6 wickets (25 Jan 2026, Cape Town) — 3rd SA20 title",
    rows: [
      { rank: 1, team: "Sunrisers Eastern Cape", short: "SEC", matches: 10, won: 5, lost: 3, nr: 2, bp: 4, points: 28, nrr: "+1.762", qualified: true, tag: "C" },
      { rank: 2, team: "Pretoria Capitals", short: "PC", matches: 10, won: 5, lost: 4, nr: 1, bp: 2, points: 24, nrr: "+0.218", qualified: true, tag: "R" },
      { rank: 3, team: "Paarl Royals", short: "PR", matches: 10, won: 5, lost: 4, nr: 1, bp: 2, points: 24, nrr: "-0.922", qualified: true, tag: "Q" },
      { rank: 4, team: "Joburg Super Kings", short: "JSK", matches: 10, won: 4, lost: 4, nr: 2, bp: 2, points: 22, nrr: "+0.045", qualified: true, tag: "Q" },
      { rank: 5, team: "Durban's Super Giants", short: "DSG", matches: 10, won: 3, lost: 4, nr: 3, bp: 1, points: 19, nrr: "-0.068" },
      { rank: 6, team: "MI Cape Town", short: "MICT", matches: 10, won: 3, lost: 6, nr: 1, bp: 0, points: 14, nrr: "-1.013" }
    ]
  },
  "2025": {
    id: "2025",
    label: "SA20 2025 (S3)",
    champion: "MI Cape Town",
    championShort: "MICT",
    runnerUp: "Sunrisers Eastern Cape",
    runnerUpShort: "SEC",
    finalSummary: "MI Cape Town defeated Sunrisers Eastern Cape for their maiden SA20 crown",
    rows: [
      { rank: 1, team: "MI Cape Town", short: "MICT", matches: 10, won: 7, lost: 2, nr: 1, bp: 5, points: 35, nrr: "+2.446", qualified: true, tag: "C" },
      { rank: 2, team: "Paarl Royals", short: "PR", matches: 10, won: 7, lost: 3, nr: 0, bp: 0, points: 28, nrr: "-0.125", qualified: true, tag: "Q" },
      { rank: 3, team: "Sunrisers Eastern Cape", short: "SEC", matches: 10, won: 5, lost: 5, nr: 0, bp: 4, points: 24, nrr: "-0.206", qualified: true, tag: "R" },
      { rank: 4, team: "Joburg Super Kings", short: "JSK", matches: 10, won: 4, lost: 5, nr: 1, bp: 1, points: 19, nrr: "-0.208", qualified: true, tag: "Q" },
      { rank: 5, team: "Pretoria Capitals", short: "PC", matches: 10, won: 2, lost: 6, nr: 2, bp: 2, points: 14, nrr: "-0.585" },
      { rank: 6, team: "Durban's Super Giants", short: "DSG", matches: 10, won: 2, lost: 6, nr: 2, bp: 0, points: 12, nrr: "-1.256" }
    ]
  },
  "2024": {
    id: "2024",
    label: "SA20 2024 (S2)",
    champion: "Sunrisers Eastern Cape",
    championShort: "SEC",
    runnerUp: "Durban's Super Giants",
    runnerUpShort: "DSG",
    finalSummary: "Sunrisers Eastern Cape beat DSG to defend their SA20 championship",
    rows: [
      { rank: 1, team: "Sunrisers Eastern Cape", short: "SEC", matches: 10, won: 7, lost: 2, nr: 1, bp: 4, points: 32, nrr: "+1.255", qualified: true, tag: "C" },
      { rank: 2, team: "Durban's Super Giants", short: "DSG", matches: 10, won: 7, lost: 3, nr: 0, bp: 3, points: 31, nrr: "+1.470", qualified: true, tag: "R" },
      { rank: 3, team: "Paarl Royals", short: "PR", matches: 10, won: 5, lost: 5, nr: 0, bp: 1, points: 22, nrr: "-0.544", qualified: true, tag: "Q" },
      { rank: 4, team: "Joburg Super Kings", short: "JSK", matches: 10, won: 3, lost: 5, nr: 2, bp: 1, points: 17, nrr: "-1.856", qualified: true, tag: "Q" },
      { rank: 5, team: "Pretoria Capitals", short: "PC", matches: 10, won: 3, lost: 6, nr: 1, bp: 1, points: 15, nrr: "-1.085" },
      { rank: 6, team: "MI Cape Town", short: "MICT", matches: 10, won: 3, lost: 7, nr: 0, bp: 1, points: 14, nrr: "+0.336" }
    ]
  },
  "2023": {
    id: "2023",
    label: "SA20 2023 (S1)",
    champion: "Sunrisers Eastern Cape",
    championShort: "SEC",
    runnerUp: "Pretoria Capitals",
    runnerUpShort: "PC",
    finalSummary: "Sunrisers Eastern Cape defeated Pretoria Capitals in the inaugural SA20 final",
    rows: [
      { rank: 1, team: "Pretoria Capitals", short: "PC", matches: 10, won: 7, lost: 3, nr: 0, bp: 3, points: 31, nrr: "+0.927", qualified: true, tag: "R" },
      { rank: 2, team: "Joburg Super Kings", short: "JSK", matches: 10, won: 6, lost: 3, nr: 1, bp: 2, points: 28, nrr: "-0.111", qualified: true, tag: "Q" },
      { rank: 3, team: "Sunrisers Eastern Cape", short: "SEC", matches: 10, won: 4, lost: 5, nr: 1, bp: 1, points: 19, nrr: "+0.316", qualified: true, tag: "C" },
      { rank: 4, team: "Paarl Royals", short: "PR", matches: 10, won: 4, lost: 5, nr: 1, bp: 1, points: 19, nrr: "-0.293", qualified: true, tag: "Q" },
      { rank: 5, team: "Durban's Super Giants", short: "DSG", matches: 10, won: 4, lost: 5, nr: 1, bp: 0, points: 18, nrr: "-0.319" },
      { rank: 6, team: "MI Cape Town", short: "MICT", matches: 10, won: 3, lost: 7, nr: 0, bp: 1, points: 13, nrr: "-0.500" }
    ]
  }
};

export const SA20_SEASON_IDS = ["2026", "2025", "2024", "2023"];

export const SA20_CHAMPIONS: LeagueChampionRecord[] = [
  { seasonId: "2026", label: "S4", yearText: "2026", champion: "Sunrisers Eastern Cape", championShort: "SEC", runnerUp: "Pretoria Capitals", runnerUpShort: "PC" },
  { seasonId: "2025", label: "S3", yearText: "2025", champion: "MI Cape Town", championShort: "MICT", runnerUp: "Sunrisers Eastern Cape", runnerUpShort: "SEC" },
  { seasonId: "2024", label: "S2", yearText: "2024", champion: "Sunrisers Eastern Cape", championShort: "SEC", runnerUp: "Durban's Super Giants", runnerUpShort: "DSG" },
  { seasonId: "2023", label: "S1", yearText: "2023", champion: "Sunrisers Eastern Cape", championShort: "SEC", runnerUp: "Pretoria Capitals", runnerUpShort: "PC" }
];

/**
 * Verified Women's Premier League final league-stage tables (all 4 seasons: 2023–2026).
 */
export const WPL_SEASONS: Record<string, LeagueSeasonData> = {
  "2026": {
    id: "2026",
    label: "WPL 2026 (S4)",
    champion: "Royal Challengers Bengaluru",
    championShort: "RCB",
    runnerUp: "Delhi Capitals",
    runnerUpShort: "DC",
    finalSummary: "RCB beat DC by 6 wickets in the final to lift their 2nd WPL title",
    rows: [
      { rank: 1, team: "Royal Challengers Bengaluru", short: "RCB", matches: 8, won: 6, lost: 2, nr: 0, points: 12, nrr: "+1.247", qualified: true, tag: "C" },
      { rank: 2, team: "Gujarat Giants", short: "GG", matches: 8, won: 5, lost: 3, nr: 0, points: 10, nrr: "-0.168", qualified: true, tag: "Q" },
      { rank: 3, team: "Delhi Capitals", short: "DC", matches: 8, won: 4, lost: 4, nr: 0, points: 8, nrr: "-0.055", qualified: true, tag: "R" },
      { rank: 4, team: "Mumbai Indians", short: "MI", matches: 8, won: 3, lost: 5, nr: 0, points: 6, nrr: "+0.059" },
      { rank: 5, team: "UP Warriorz", short: "UPW", matches: 8, won: 2, lost: 6, nr: 0, points: 4, nrr: "-1.076" }
    ]
  },
  "2025": {
    id: "2025",
    label: "WPL 2025 (S3)",
    champion: "Mumbai Indians",
    championShort: "MI",
    runnerUp: "Delhi Capitals",
    runnerUpShort: "DC",
    finalSummary: "Mumbai Indians edged Delhi Capitals in the final for their 2nd WPL trophy",
    rows: [
      { rank: 1, team: "Delhi Capitals", short: "DC", matches: 8, won: 5, lost: 3, nr: 0, points: 10, nrr: "+0.396", qualified: true, tag: "R" },
      { rank: 2, team: "Mumbai Indians", short: "MI", matches: 8, won: 5, lost: 3, nr: 0, points: 10, nrr: "+0.192", qualified: true, tag: "C" },
      { rank: 3, team: "Gujarat Giants", short: "GG", matches: 8, won: 4, lost: 4, nr: 0, points: 8, nrr: "+0.228", qualified: true, tag: "Q" },
      { rank: 4, team: "Royal Challengers Bengaluru", short: "RCB", matches: 8, won: 3, lost: 5, nr: 0, points: 6, nrr: "-0.196" },
      { rank: 5, team: "UP Warriorz", short: "UPW", matches: 8, won: 3, lost: 5, nr: 0, points: 6, nrr: "-0.624" }
    ]
  },
  "2024": {
    id: "2024",
    label: "WPL 2024 (S2)",
    champion: "Royal Challengers Bengaluru",
    championShort: "RCB",
    runnerUp: "Delhi Capitals",
    runnerUpShort: "DC",
    finalSummary: "RCB defeated Delhi Capitals to clinch their maiden WPL championship",
    rows: [
      { rank: 1, team: "Delhi Capitals", short: "DC", matches: 8, won: 6, lost: 2, nr: 0, points: 12, nrr: "+1.198", qualified: true, tag: "R" },
      { rank: 2, team: "Mumbai Indians", short: "MI", matches: 8, won: 5, lost: 3, nr: 0, points: 10, nrr: "+0.024", qualified: true, tag: "Q" },
      { rank: 3, team: "Royal Challengers Bengaluru", short: "RCB", matches: 8, won: 4, lost: 4, nr: 0, points: 8, nrr: "+0.306", qualified: true, tag: "C" },
      { rank: 4, team: "UP Warriorz", short: "UPW", matches: 8, won: 3, lost: 5, nr: 0, points: 6, nrr: "-0.371" },
      { rank: 5, team: "Gujarat Giants", short: "GG", matches: 8, won: 2, lost: 6, nr: 0, points: 4, nrr: "-1.158" }
    ]
  },
  "2023": {
    id: "2023",
    label: "WPL 2023 (S1)",
    champion: "Mumbai Indians",
    championShort: "MI",
    runnerUp: "Delhi Capitals",
    runnerUpShort: "DC",
    finalSummary: "Mumbai Indians beat Delhi Capitals to win the inaugural WPL season",
    rows: [
      { rank: 1, team: "Delhi Capitals", short: "DC", matches: 8, won: 6, lost: 2, nr: 0, points: 12, nrr: "+1.856", qualified: true, tag: "R" },
      { rank: 2, team: "Mumbai Indians", short: "MI", matches: 8, won: 6, lost: 2, nr: 0, points: 12, nrr: "+1.711", qualified: true, tag: "C" },
      { rank: 3, team: "UP Warriorz", short: "UPW", matches: 8, won: 4, lost: 4, nr: 0, points: 8, nrr: "-0.200", qualified: true, tag: "Q" },
      { rank: 4, team: "Royal Challengers Bangalore", short: "RCB", matches: 8, won: 2, lost: 6, nr: 0, points: 4, nrr: "-1.137" },
      { rank: 5, team: "Gujarat Giants", short: "GG", matches: 8, won: 2, lost: 6, nr: 0, points: 4, nrr: "-2.220" }
    ]
  }
};

export const WPL_SEASON_IDS = ["2026", "2025", "2024", "2023"];

export const WPL_CHAMPIONS: LeagueChampionRecord[] = [
  { seasonId: "2026", label: "S4", yearText: "2026", champion: "Royal Challengers Bengaluru", championShort: "RCB", runnerUp: "Delhi Capitals", runnerUpShort: "DC" },
  { seasonId: "2025", label: "S3", yearText: "2025", champion: "Mumbai Indians", championShort: "MI", runnerUp: "Delhi Capitals", runnerUpShort: "DC" },
  { seasonId: "2024", label: "S2", yearText: "2024", champion: "Royal Challengers Bengaluru", championShort: "RCB", runnerUp: "Delhi Capitals", runnerUpShort: "DC" },
  { seasonId: "2023", label: "S1", yearText: "2023", champion: "Mumbai Indians", championShort: "MI", runnerUp: "Delhi Capitals", runnerUpShort: "DC" }
];
