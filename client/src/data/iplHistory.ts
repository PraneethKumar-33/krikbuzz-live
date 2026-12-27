export interface IplSeasonRow {
  rank: number;
  team: string;
  short: string;
  matches: number;
  won: number;
  lost: number;
  nr: number;
  points: number;
  nrr: string;
  qualified?: boolean;
  tag?: "C" | "R" | "Q";
}

export interface IplSeasonData {
  year: number;
  champion: string;
  championShort: string;
  runnerUp: string;
  runnerUpShort: string;
  finalSummary: string;
  rows: IplSeasonRow[];
}

export interface IplChampionRecord {
  year: number;
  champion: string;
  championShort: string;
  runnerUp: string;
  runnerUpShort: string;
}

/**
 * Verified official IPL league-stage points tables (2019–2026).
 * Source: Wikipedia / StatisticsTimes / Cricwindow final standings.
 */
export const IPL_SEASONS: Record<number, IplSeasonData> = {
  2026: {
    year: 2026,
    champion: "Royal Challengers Bengaluru",
    championShort: "RCB",
    runnerUp: "Gujarat Titans",
    runnerUpShort: "GT",
    finalSummary: "RCB beat GT by 5 wickets (31 May 2026, Ahmedabad) — back-to-back titles",
    rows: [
      { rank: 1, team: "Royal Challengers Bengaluru", short: "RCB", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+0.783", qualified: true, tag: "C" },
      { rank: 2, team: "Gujarat Titans", short: "GT", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+0.695", qualified: true, tag: "R" },
      { rank: 3, team: "Sunrisers Hyderabad", short: "SRH", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+0.524", qualified: true, tag: "Q" },
      { rank: 4, team: "Rajasthan Royals", short: "RR", matches: 14, won: 8, lost: 6, nr: 0, points: 16, nrr: "+0.189", qualified: true, tag: "Q" },
      { rank: 5, team: "Punjab Kings", short: "PBKS", matches: 14, won: 7, lost: 6, nr: 1, points: 15, nrr: "+0.309" },
      { rank: 6, team: "Delhi Capitals", short: "DC", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "-0.651" },
      { rank: 7, team: "Kolkata Knight Riders", short: "KKR", matches: 14, won: 6, lost: 7, nr: 1, points: 13, nrr: "-0.147" },
      { rank: 8, team: "Chennai Super Kings", short: "CSK", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.345" },
      { rank: 9, team: "Mumbai Indians", short: "MI", matches: 14, won: 4, lost: 10, nr: 0, points: 8, nrr: "-0.584" },
      { rank: 10, team: "Lucknow Super Giants", short: "LSG", matches: 14, won: 4, lost: 10, nr: 0, points: 8, nrr: "-0.740" }
    ]
  },
  2025: {
    year: 2025,
    champion: "Royal Challengers Bengaluru",
    championShort: "RCB",
    runnerUp: "Punjab Kings",
    runnerUpShort: "PBKS",
    finalSummary: "RCB defeated PBKS in the final to lift their maiden IPL title",
    rows: [
      { rank: 1, team: "Punjab Kings", short: "PBKS", matches: 14, won: 9, lost: 4, nr: 1, points: 19, nrr: "+0.372", qualified: true, tag: "R" },
      { rank: 2, team: "Royal Challengers Bengaluru", short: "RCB", matches: 14, won: 9, lost: 4, nr: 1, points: 19, nrr: "+0.301", qualified: true, tag: "C" },
      { rank: 3, team: "Gujarat Titans", short: "GT", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+0.254", qualified: true, tag: "Q" },
      { rank: 4, team: "Mumbai Indians", short: "MI", matches: 14, won: 8, lost: 6, nr: 0, points: 16, nrr: "+1.142", qualified: true, tag: "Q" },
      { rank: 5, team: "Delhi Capitals", short: "DC", matches: 14, won: 7, lost: 6, nr: 1, points: 15, nrr: "+0.011" },
      { rank: 6, team: "Sunrisers Hyderabad", short: "SRH", matches: 14, won: 6, lost: 7, nr: 1, points: 13, nrr: "-0.241" },
      { rank: 7, team: "Lucknow Super Giants", short: "LSG", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.376" },
      { rank: 8, team: "Kolkata Knight Riders", short: "KKR", matches: 14, won: 5, lost: 7, nr: 2, points: 12, nrr: "-0.305" },
      { rank: 9, team: "Rajasthan Royals", short: "RR", matches: 14, won: 4, lost: 10, nr: 0, points: 8, nrr: "-0.549" },
      { rank: 10, team: "Chennai Super Kings", short: "CSK", matches: 14, won: 4, lost: 10, nr: 0, points: 8, nrr: "-0.647" }
    ]
  },
  2024: {
    year: 2024,
    champion: "Kolkata Knight Riders",
    championShort: "KKR",
    runnerUp: "Sunrisers Hyderabad",
    runnerUpShort: "SRH",
    finalSummary: "KKR beat SRH in the final to clinch their 3rd IPL trophy",
    rows: [
      { rank: 1, team: "Kolkata Knight Riders", short: "KKR", matches: 14, won: 9, lost: 3, nr: 2, points: 20, nrr: "+1.428", qualified: true, tag: "C" },
      { rank: 2, team: "Sunrisers Hyderabad", short: "SRH", matches: 14, won: 8, lost: 5, nr: 1, points: 17, nrr: "+0.414", qualified: true, tag: "R" },
      { rank: 3, team: "Rajasthan Royals", short: "RR", matches: 14, won: 8, lost: 5, nr: 1, points: 17, nrr: "+0.273", qualified: true, tag: "Q" },
      { rank: 4, team: "Royal Challengers Bengaluru", short: "RCB", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "+0.459", qualified: true, tag: "Q" },
      { rank: 5, team: "Chennai Super Kings", short: "CSK", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "+0.392" },
      { rank: 6, team: "Delhi Capitals", short: "DC", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "-0.377" },
      { rank: 7, team: "Lucknow Super Giants", short: "LSG", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "-0.667" },
      { rank: 8, team: "Gujarat Titans", short: "GT", matches: 14, won: 5, lost: 7, nr: 2, points: 12, nrr: "-1.063" },
      { rank: 9, team: "Punjab Kings", short: "PBKS", matches: 14, won: 5, lost: 9, nr: 0, points: 10, nrr: "-0.353" },
      { rank: 10, team: "Mumbai Indians", short: "MI", matches: 14, won: 4, lost: 10, nr: 0, points: 8, nrr: "-0.318" }
    ]
  },
  2023: {
    year: 2023,
    champion: "Chennai Super Kings",
    championShort: "CSK",
    runnerUp: "Gujarat Titans",
    runnerUpShort: "GT",
    finalSummary: "CSK defeated GT in a thrilling last-ball DLS final for title #5",
    rows: [
      { rank: 1, team: "Gujarat Titans", short: "GT", matches: 14, won: 10, lost: 4, nr: 0, points: 20, nrr: "+0.809", qualified: true, tag: "R" },
      { rank: 2, team: "Chennai Super Kings", short: "CSK", matches: 14, won: 8, lost: 5, nr: 1, points: 17, nrr: "+0.652", qualified: true, tag: "C" },
      { rank: 3, team: "Lucknow Super Giants", short: "LSG", matches: 14, won: 8, lost: 5, nr: 1, points: 17, nrr: "+0.284", qualified: true, tag: "Q" },
      { rank: 4, team: "Mumbai Indians", short: "MI", matches: 14, won: 8, lost: 6, nr: 0, points: 16, nrr: "-0.044", qualified: true, tag: "Q" },
      { rank: 5, team: "Rajasthan Royals", short: "RR", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "+0.148" },
      { rank: 6, team: "Royal Challengers Bangalore", short: "RCB", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "+0.135" },
      { rank: 7, team: "Kolkata Knight Riders", short: "KKR", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.239" },
      { rank: 8, team: "Punjab Kings", short: "PBKS", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.304" },
      { rank: 9, team: "Delhi Capitals", short: "DC", matches: 14, won: 5, lost: 9, nr: 0, points: 10, nrr: "-0.808" },
      { rank: 10, team: "Sunrisers Hyderabad", short: "SRH", matches: 14, won: 4, lost: 10, nr: 0, points: 8, nrr: "-0.590" }
    ]
  },
  2022: {
    year: 2022,
    champion: "Gujarat Titans",
    championShort: "GT",
    runnerUp: "Rajasthan Royals",
    runnerUpShort: "RR",
    finalSummary: "Gujarat Titans won the title in their debut IPL season, beating RR",
    rows: [
      { rank: 1, team: "Gujarat Titans", short: "GT", matches: 14, won: 10, lost: 4, nr: 0, points: 20, nrr: "+0.316", qualified: true, tag: "C" },
      { rank: 2, team: "Rajasthan Royals", short: "RR", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+0.298", qualified: true, tag: "R" },
      { rank: 3, team: "Lucknow Super Giants", short: "LSG", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+0.251", qualified: true, tag: "Q" },
      { rank: 4, team: "Royal Challengers Bangalore", short: "RCB", matches: 14, won: 8, lost: 6, nr: 0, points: 16, nrr: "-0.253", qualified: true, tag: "Q" },
      { rank: 5, team: "Delhi Capitals", short: "DC", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "+0.204" },
      { rank: 6, team: "Punjab Kings", short: "PBKS", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "+0.126" },
      { rank: 7, team: "Kolkata Knight Riders", short: "KKR", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "+0.146" },
      { rank: 8, team: "Sunrisers Hyderabad", short: "SRH", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.379" },
      { rank: 9, team: "Chennai Super Kings", short: "CSK", matches: 14, won: 4, lost: 10, nr: 0, points: 8, nrr: "-0.203" },
      { rank: 10, team: "Mumbai Indians", short: "MI", matches: 14, won: 4, lost: 10, nr: 0, points: 8, nrr: "-0.506" }
    ]
  },
  2021: {
    year: 2021,
    champion: "Chennai Super Kings",
    championShort: "CSK",
    runnerUp: "Kolkata Knight Riders",
    runnerUpShort: "KKR",
    finalSummary: "CSK beat KKR in Dubai to claim their 4th IPL championship",
    rows: [
      { rank: 1, team: "Delhi Capitals", short: "DC", matches: 14, won: 10, lost: 4, nr: 0, points: 20, nrr: "+0.481", qualified: true, tag: "Q" },
      { rank: 2, team: "Chennai Super Kings", short: "CSK", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+0.455", qualified: true, tag: "C" },
      { rank: 3, team: "Royal Challengers Bangalore", short: "RCB", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "-0.140", qualified: true, tag: "Q" },
      { rank: 4, team: "Kolkata Knight Riders", short: "KKR", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "+0.587", qualified: true, tag: "R" },
      { rank: 5, team: "Mumbai Indians", short: "MI", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "+0.116" },
      { rank: 6, team: "Punjab Kings", short: "PBKS", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.001" },
      { rank: 7, team: "Rajasthan Royals", short: "RR", matches: 14, won: 5, lost: 9, nr: 0, points: 10, nrr: "-0.993" },
      { rank: 8, team: "Sunrisers Hyderabad", short: "SRH", matches: 14, won: 3, lost: 11, nr: 0, points: 6, nrr: "-0.545" }
    ]
  },
  2020: {
    year: 2020,
    champion: "Mumbai Indians",
    championShort: "MI",
    runnerUp: "Delhi Capitals",
    runnerUpShort: "DC",
    finalSummary: "MI dominated DC in Dubai to win their record 5th IPL title",
    rows: [
      { rank: 1, team: "Mumbai Indians", short: "MI", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+1.107", qualified: true, tag: "C" },
      { rank: 2, team: "Delhi Capitals", short: "DC", matches: 14, won: 8, lost: 6, nr: 0, points: 16, nrr: "-0.109", qualified: true, tag: "R" },
      { rank: 3, team: "Sunrisers Hyderabad", short: "SRH", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "+0.608", qualified: true, tag: "Q" },
      { rank: 4, team: "Royal Challengers Bangalore", short: "RCB", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "-0.172", qualified: true, tag: "Q" },
      { rank: 5, team: "Kolkata Knight Riders", short: "KKR", matches: 14, won: 7, lost: 7, nr: 0, points: 14, nrr: "-0.214" },
      { rank: 6, team: "Kings XI Punjab", short: "PBKS", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.162" },
      { rank: 7, team: "Chennai Super Kings", short: "CSK", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.455" },
      { rank: 8, team: "Rajasthan Royals", short: "RR", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.569" }
    ]
  },
  2019: {
    year: 2019,
    champion: "Mumbai Indians",
    championShort: "MI",
    runnerUp: "Chennai Super Kings",
    runnerUpShort: "CSK",
    finalSummary: "MI edged CSK by 1 run in an iconic final-ball thriller in Hyderabad",
    rows: [
      { rank: 1, team: "Mumbai Indians", short: "MI", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+0.421", qualified: true, tag: "C" },
      { rank: 2, team: "Chennai Super Kings", short: "CSK", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+0.131", qualified: true, tag: "R" },
      { rank: 3, team: "Delhi Capitals", short: "DC", matches: 14, won: 9, lost: 5, nr: 0, points: 18, nrr: "+0.044", qualified: true, tag: "Q" },
      { rank: 4, team: "Sunrisers Hyderabad", short: "SRH", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "+0.577", qualified: true, tag: "Q" },
      { rank: 5, team: "Kolkata Knight Riders", short: "KKR", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "+0.032" },
      { rank: 6, team: "Kings XI Punjab", short: "PBKS", matches: 14, won: 6, lost: 8, nr: 0, points: 12, nrr: "-0.251" },
      { rank: 7, team: "Rajasthan Royals", short: "RR", matches: 14, won: 5, lost: 8, nr: 1, points: 11, nrr: "-0.449" },
      { rank: 8, team: "Royal Challengers Bangalore", short: "RCB", matches: 14, won: 5, lost: 8, nr: 1, points: 11, nrr: "-0.577" }
    ]
  }
};

export const IPL_SEASON_YEARS = Object.keys(IPL_SEASONS)
  .map(Number)
  .sort((a, b) => b - a);

/**
 * Complete IPL Champions & Runners-Up Roll of Honour (2008–2026).
 */
export const IPL_CHAMPIONS: IplChampionRecord[] = [
  { year: 2026, champion: "Royal Challengers Bengaluru", championShort: "RCB", runnerUp: "Gujarat Titans", runnerUpShort: "GT" },
  { year: 2025, champion: "Royal Challengers Bengaluru", championShort: "RCB", runnerUp: "Punjab Kings", runnerUpShort: "PBKS" },
  { year: 2024, champion: "Kolkata Knight Riders", championShort: "KKR", runnerUp: "Sunrisers Hyderabad", runnerUpShort: "SRH" },
  { year: 2023, champion: "Chennai Super Kings", championShort: "CSK", runnerUp: "Gujarat Titans", runnerUpShort: "GT" },
  { year: 2022, champion: "Gujarat Titans", championShort: "GT", runnerUp: "Rajasthan Royals", runnerUpShort: "RR" },
  { year: 2021, champion: "Chennai Super Kings", championShort: "CSK", runnerUp: "Kolkata Knight Riders", runnerUpShort: "KKR" },
  { year: 2020, champion: "Mumbai Indians", championShort: "MI", runnerUp: "Delhi Capitals", runnerUpShort: "DC" },
  { year: 2019, champion: "Mumbai Indians", championShort: "MI", runnerUp: "Chennai Super Kings", runnerUpShort: "CSK" },
  { year: 2018, champion: "Chennai Super Kings", championShort: "CSK", runnerUp: "Sunrisers Hyderabad", runnerUpShort: "SRH" },
  { year: 2017, champion: "Mumbai Indians", championShort: "MI", runnerUp: "Rising Pune Supergiant", runnerUpShort: "RPS" },
  { year: 2016, champion: "Sunrisers Hyderabad", championShort: "SRH", runnerUp: "Royal Challengers Bangalore", runnerUpShort: "RCB" },
  { year: 2015, champion: "Mumbai Indians", championShort: "MI", runnerUp: "Chennai Super Kings", runnerUpShort: "CSK" },
  { year: 2014, champion: "Kolkata Knight Riders", championShort: "KKR", runnerUp: "Kings XI Punjab", runnerUpShort: "PBKS" },
  { year: 2013, champion: "Mumbai Indians", championShort: "MI", runnerUp: "Chennai Super Kings", runnerUpShort: "CSK" },
  { year: 2012, champion: "Kolkata Knight Riders", championShort: "KKR", runnerUp: "Chennai Super Kings", runnerUpShort: "CSK" },
  { year: 2011, champion: "Chennai Super Kings", championShort: "CSK", runnerUp: "Royal Challengers Bangalore", runnerUpShort: "RCB" },
  { year: 2010, champion: "Chennai Super Kings", championShort: "CSK", runnerUp: "Mumbai Indians", runnerUpShort: "MI" },
  { year: 2009, champion: "Deccan Chargers", championShort: "DEC", runnerUp: "Royal Challengers Bangalore", runnerUpShort: "RCB" },
  { year: 2008, champion: "Rajasthan Royals", championShort: "RR", runnerUp: "Chennai Super Kings", runnerUpShort: "CSK" }
];
