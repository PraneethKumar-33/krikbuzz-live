import type {
  GenderCategory,
  MatchContext,
  MatchRecord,
  PlayerProfile,
  TossInfo,
  WeatherInfo
} from "../types.js";

export interface TeamSquad {
  code: string;
  name: string;
  shortName: string;
  flag: string;
  category: GenderCategory;
  accentHex: string;
  batters: string[];
  bowlers: string[];
  xi: PlayerProfile[];
}

function makeTeam(
  code: string,
  name: string,
  shortName: string,
  flag: string,
  category: GenderCategory,
  accentHex: string,
  xi: PlayerProfile[],
  bowlerNames: string[]
): TeamSquad {
  return {
    code,
    name,
    shortName,
    flag,
    category,
    accentHex,
    batters: xi.map((p) => p.name),
    bowlers: bowlerNames,
    xi
  };
}

// ---- REAL INTERNATIONAL MEN'S TEAMS ----
export const MENS_TEAMS: Record<string, TeamSquad> = {
  IND: makeTeam(
    "IND",
    "India",
    "IND",
    "🇮🇳",
    "men",
    "#38bdf8",
    [
      { name: "Rohit Sharma", role: "BAT", isCaptain: true },
      { name: "Yashasvi Jaiswal", role: "BAT" },
      { name: "Virat Kohli", role: "BAT" },
      { name: "Suryakumar Yadav", role: "BAT" },
      { name: "Rishabh Pant", role: "WK", isWicketKeeper: true },
      { name: "Hardik Pandya", role: "AR", bowlingStyle: "RMF" },
      { name: "Ravindra Jadeja", role: "AR", bowlingStyle: "SLA" },
      { name: "Axar Patel", role: "AR", bowlingStyle: "SLA" },
      { name: "Kuldeep Yadav", role: "BOWL", bowlingStyle: "LAC" },
      { name: "Jasprit Bumrah", role: "BOWL", bowlingStyle: "RF" },
      { name: "Arshdeep Singh", role: "BOWL", bowlingStyle: "LMF" }
    ],
    ["Jasprit Bumrah", "Arshdeep Singh", "Hardik Pandya", "Axar Patel", "Kuldeep Yadav"]
  ),
  AUS: makeTeam(
    "AUS",
    "Australia",
    "AUS",
    "🇦🇺",
    "men",
    "#facc15",
    [
      { name: "Travis Head", role: "BAT" },
      { name: "Mitchell Marsh", role: "AR", isCaptain: true, bowlingStyle: "RMF" },
      { name: "David Warner", role: "BAT" },
      { name: "Glenn Maxwell", role: "AR", bowlingStyle: "OB" },
      { name: "Marcus Stoinis", role: "AR", bowlingStyle: "RMF" },
      { name: "Tim David", role: "BAT" },
      { name: "Matthew Wade", role: "WK", isWicketKeeper: true },
      { name: "Pat Cummins", role: "BOWL", bowlingStyle: "RF" },
      { name: "Mitchell Starc", role: "BOWL", bowlingStyle: "LF" },
      { name: "Adam Zampa", role: "BOWL", bowlingStyle: "LB" },
      { name: "Josh Hazlewood", role: "BOWL", bowlingStyle: "RFM" }
    ],
    ["Mitchell Starc", "Josh Hazlewood", "Pat Cummins", "Adam Zampa", "Glenn Maxwell"]
  ),
  ENG: makeTeam(
    "ENG",
    "England",
    "ENG",
    "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    "men",
    "#f43f5e",
    [
      { name: "Phil Salt", role: "WK", isWicketKeeper: true },
      { name: "Jos Buttler", role: "BAT", isCaptain: true },
      { name: "Will Jacks", role: "AR", bowlingStyle: "OB" },
      { name: "Jonny Bairstow", role: "BAT" },
      { name: "Harry Brook", role: "BAT" },
      { name: "Liam Livingstone", role: "AR", bowlingStyle: "LB" },
      { name: "Sam Curran", role: "AR", bowlingStyle: "LMF" },
      { name: "Moeen Ali", role: "AR", bowlingStyle: "OB" },
      { name: "Jofra Archer", role: "BOWL", bowlingStyle: "RF" },
      { name: "Adil Rashid", role: "BOWL", bowlingStyle: "LB" },
      { name: "Mark Wood", role: "BOWL", bowlingStyle: "RF" }
    ],
    ["Jofra Archer", "Mark Wood", "Sam Curran", "Adil Rashid", "Moeen Ali"]
  ),
  SA: makeTeam(
    "SA",
    "South Africa",
    "SA",
    "🇿🇦",
    "men",
    "#22c55e",
    [
      { name: "Quinton de Kock", role: "WK", isWicketKeeper: true },
      { name: "Reeza Hendricks", role: "BAT" },
      { name: "Aiden Markram", role: "AR", isCaptain: true, bowlingStyle: "OB" },
      { name: "Heinrich Klaasen", role: "BAT" },
      { name: "David Miller", role: "BAT" },
      { name: "Tristan Stubbs", role: "BAT" },
      { name: "Marco Jansen", role: "AR", bowlingStyle: "LF" },
      { name: "Keshav Maharaj", role: "BOWL", bowlingStyle: "SLA" },
      { name: "Kagiso Rabada", role: "BOWL", bowlingStyle: "RF" },
      { name: "Anrich Nortje", role: "BOWL", bowlingStyle: "RF" },
      { name: "Tabraiz Shamsi", role: "BOWL", bowlingStyle: "LAC" }
    ],
    ["Kagiso Rabada", "Anrich Nortje", "Marco Jansen", "Keshav Maharaj", "Tabraiz Shamsi"]
  ),
  NZ: makeTeam(
    "NZ",
    "New Zealand",
    "NZ",
    "🇳🇿",
    "men",
    "#e2e8f0",
    [
      { name: "Finn Allen", role: "BAT" },
      { name: "Devon Conway", role: "WK", isWicketKeeper: true },
      { name: "Kane Williamson", role: "BAT", isCaptain: true },
      { name: "Rachin Ravindra", role: "AR", bowlingStyle: "SLA" },
      { name: "Daryl Mitchell", role: "AR", bowlingStyle: "RM" },
      { name: "Glenn Phillips", role: "BAT" },
      { name: "Mitchell Santner", role: "AR", bowlingStyle: "SLA" },
      { name: "Matt Henry", role: "BOWL", bowlingStyle: "RFM" },
      { name: "Trent Boult", role: "BOWL", bowlingStyle: "LF" },
      { name: "Lockie Ferguson", role: "BOWL", bowlingStyle: "RF" },
      { name: "Ish Sodhi", role: "BOWL", bowlingStyle: "LB" }
    ],
    ["Trent Boult", "Lockie Ferguson", "Matt Henry", "Mitchell Santner", "Ish Sodhi"]
  )
};

// ---- REAL INTERNATIONAL WOMEN'S TEAMS ----
export const WOMENS_TEAMS: Record<string, TeamSquad> = {
  "IND-W": makeTeam(
    "IND-W",
    "India Women",
    "IND-W",
    "🇮🇳",
    "women",
    "#38bdf8",
    [
      { name: "Shafali Verma", role: "BAT" },
      { name: "Smriti Mandhana", role: "BAT" },
      { name: "Jemimah Rodrigues", role: "BAT" },
      { name: "Harmanpreet Kaur", role: "AR", isCaptain: true, bowlingStyle: "OB" },
      { name: "Richa Ghosh", role: "WK", isWicketKeeper: true },
      { name: "Deepti Sharma", role: "AR", bowlingStyle: "OB" },
      { name: "Amanjot Kaur", role: "AR", bowlingStyle: "RM" },
      { name: "Pooja Vastrakar", role: "AR", bowlingStyle: "RMF" },
      { name: "Radha Yadav", role: "BOWL", bowlingStyle: "SLA" },
      { name: "Shreyanka Patil", role: "BOWL", bowlingStyle: "OB" },
      { name: "Renuka Singh", role: "BOWL", bowlingStyle: "RMF" }
    ],
    ["Renuka Singh", "Pooja Vastrakar", "Deepti Sharma", "Radha Yadav", "Shreyanka Patil"]
  ),
  "AUS-W": makeTeam(
    "AUS-W",
    "Australia Women",
    "AUS-W",
    "🇦🇺",
    "women",
    "#facc15",
    [
      { name: "Alyssa Healy", role: "WK", isCaptain: true, isWicketKeeper: true },
      { name: "Beth Mooney", role: "BAT" },
      { name: "Ellyse Perry", role: "AR", bowlingStyle: "RFM" },
      { name: "Ashleigh Gardner", role: "AR", bowlingStyle: "OB" },
      { name: "Tahlia McGrath", role: "AR", bowlingStyle: "RM" },
      { name: "Phoebe Litchfield", role: "BAT" },
      { name: "Grace Harris", role: "BAT" },
      { name: "Annabel Sutherland", role: "AR", bowlingStyle: "RMF" },
      { name: "Sophie Molineux", role: "BOWL", bowlingStyle: "SLA" },
      { name: "Megan Schutt", role: "BOWL", bowlingStyle: "RFM" },
      { name: "Alana King", role: "BOWL", bowlingStyle: "LB" }
    ],
    ["Megan Schutt", "Ellyse Perry", "Ashleigh Gardner", "Annabel Sutherland", "Alana King"]
  ),
  "ENG-W": makeTeam(
    "ENG-W",
    "England Women",
    "ENG-W",
    "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    "women",
    "#f43f5e",
    [
      { name: "Danni Wyatt-Hodge", role: "BAT" },
      { name: "Sophia Dunkley", role: "BAT" },
      { name: "Nat Sciver-Brunt", role: "AR", bowlingStyle: "RMF" },
      { name: "Heather Knight", role: "BAT", isCaptain: true },
      { name: "Amy Jones", role: "WK", isWicketKeeper: true },
      { name: "Alice Capsey", role: "AR", bowlingStyle: "OB" },
      { name: "Charlie Dean", role: "AR", bowlingStyle: "OB" },
      { name: "Sophie Ecclestone", role: "BOWL", bowlingStyle: "SLA" },
      { name: "Sarah Glenn", role: "BOWL", bowlingStyle: "LB" },
      { name: "Lauren Bell", role: "BOWL", bowlingStyle: "RFM" },
      { name: "Kate Cross", role: "BOWL", bowlingStyle: "RMF" }
    ],
    ["Lauren Bell", "Kate Cross", "Nat Sciver-Brunt", "Sophie Ecclestone", "Sarah Glenn"]
  ),
  "SA-W": makeTeam(
    "SA-W",
    "South Africa Women",
    "SA-W",
    "🇿🇦",
    "women",
    "#22c55e",
    [
      { name: "Laura Wolvaardt", role: "BAT", isCaptain: true },
      { name: "Tazmin Brits", role: "BAT" },
      { name: "Marizanne Kapp", role: "AR", bowlingStyle: "RMF" },
      { name: "Sune Luus", role: "AR", bowlingStyle: "LB" },
      { name: "Anneke Bosch", role: "BAT" },
      { name: "Chloe Tryon", role: "AR", bowlingStyle: "SLA" },
      { name: "Sinalo Jafta", role: "WK", isWicketKeeper: true },
      { name: "Nadine de Klerk", role: "AR", bowlingStyle: "RMF" },
      { name: "Nonkululeko Mlaba", role: "BOWL", bowlingStyle: "SLA" },
      { name: "Ayabonga Khaka", role: "BOWL", bowlingStyle: "RMF" },
      { name: "Masabata Klaas", role: "BOWL", bowlingStyle: "RM" }
    ],
    ["Marizanne Kapp", "Ayabonga Khaka", "Nadine de Klerk", "Nonkululeko Mlaba", "Masabata Klaas"]
  ),
  "NZ-W": makeTeam(
    "NZ-W",
    "New Zealand Women",
    "NZ-W",
    "🇳🇿",
    "women",
    "#e2e8f0",
    [
      { name: "Suzie Bates", role: "BAT" },
      { name: "Georgia Plimmer", role: "BAT" },
      { name: "Amelia Kerr", role: "AR", bowlingStyle: "LB" },
      { name: "Sophie Devine", role: "AR", isCaptain: true, bowlingStyle: "RMF" },
      { name: "Brooke Halliday", role: "BAT" },
      { name: "Maddy Green", role: "BAT" },
      { name: "Isabella Gaze", role: "WK", isWicketKeeper: true },
      { name: "Lea Tahuhu", role: "BOWL", bowlingStyle: "RFM" },
      { name: "Rosemary Mair", role: "BOWL", bowlingStyle: "RMF" },
      { name: "Jess Kerr", role: "BOWL", bowlingStyle: "RMF" },
      { name: "Eden Carson", role: "BOWL", bowlingStyle: "OB" }
    ],
    ["Lea Tahuhu", "Jess Kerr", "Rosemary Mair", "Amelia Kerr", "Eden Carson"]
  )
};

export const ALL_TEAMS: Record<string, TeamSquad> = {
  ...MENS_TEAMS,
  ...WOMENS_TEAMS
};

export function findTeamByName(name: string): TeamSquad | null {
  const lower = name.toLowerCase();
  for (const t of Object.values(ALL_TEAMS)) {
    if (t.name.toLowerCase() === lower || t.shortName.toLowerCase() === lower) {
      return t;
    }
  }
  return null;
}

export interface VenueProfile {
  name: string;
  city: string;
  capacity: number;
  pitchReport: string;
  weatherPresets: Array<{
    condition: string;
    icon: WeatherInfo["icon"];
    tempC: number;
    humidityPct: number;
    windKph: number;
    windDir: string;
    dewFactor: WeatherInfo["dewFactor"];
  }>;
}

export const VENUES: Record<string, VenueProfile> = {
  wankhede: {
    name: "Wankhede Stadium",
    city: "Mumbai, India",
    capacity: 33108,
    pitchReport: "Good bounce with sea-breeze swing early; short boundaries favor strokeplay and dew aids chasing.",
    weatherPresets: [
      { condition: "Humid & Clear", icon: "moon", tempC: 29, humidityPct: 74, windKph: 16, windDir: "W", dewFactor: "High" },
      { condition: "Clear Coastal Evening", icon: "wind", tempC: 28, humidityPct: 68, windKph: 19, windDir: "SW", dewFactor: "High" }
    ]
  },
  dypatil: {
    name: "D.Y. Patil Stadium",
    city: "Navi Mumbai, India",
    capacity: 55000,
    pitchReport: "Flat, true-bounce batting deck with quick outfield; spinners get grip in the middle overs.",
    weatherPresets: [
      { condition: "Clear Sky", icon: "moon", tempC: 27, humidityPct: 64, windKph: 12, windDir: "NW", dewFactor: "Moderate" },
      { condition: "Light Haze", icon: "haze", tempC: 30, humidityPct: 58, windKph: 11, windDir: "W", dewFactor: "Moderate" }
    ]
  },
  ahmedabad: {
    name: "Narendra Modi Stadium",
    city: "Ahmedabad, India",
    capacity: 132000,
    pitchReport: "Balanced surface with pace-friendly carry early; big square boundaries bring spinners into play.",
    weatherPresets: [
      { condition: "Clear & Warm", icon: "sun", tempC: 31, humidityPct: 44, windKph: 13, windDir: "NW", dewFactor: "Low" },
      { condition: "Breezy Evening", icon: "wind", tempC: 26, humidityPct: 52, windKph: 18, windDir: "N", dewFactor: "Moderate" }
    ]
  },
  lords: {
    name: "Lord's Cricket Ground",
    city: "London, England",
    capacity: 31100,
    pitchReport: "Famous slope creates lateral seam movement; disciplined lengths rewarded before easing up for batters.",
    weatherPresets: [
      { condition: "Partly Cloudy", icon: "cloud", tempC: 19, humidityPct: 66, windKph: 20, windDir: "SW", dewFactor: "Low" },
      { condition: "Crisp & Overcast", icon: "cloud", tempC: 17, humidityPct: 71, windKph: 15, windDir: "W", dewFactor: "Low" }
    ]
  },
  edenpark: {
    name: "Eden Park",
    city: "Auckland, New Zealand",
    capacity: 50000,
    pitchReport: "Drop-in pitch with crisp carry and short straight boundaries — high-scoring T20I venue.",
    weatherPresets: [
      { condition: "Breezy & Clear", icon: "wind", tempC: 18, humidityPct: 62, windKph: 24, windDir: "SW", dewFactor: "Low" },
      { condition: "Partly Cloudy", icon: "cloud", tempC: 16, humidityPct: 69, windKph: 19, windDir: "W", dewFactor: "Moderate" }
    ]
  },
  mcg: {
    name: "Melbourne Cricket Ground",
    city: "Melbourne, Australia",
    capacity: 100024,
    pitchReport: "Extra bounce and pace off the deck with vast boundaries; running between wickets matters.",
    weatherPresets: [
      { condition: "Clear Night", icon: "moon", tempC: 21, humidityPct: 48, windKph: 14, windDir: "SE", dewFactor: "Low" },
      { condition: "Sunny & Mild", icon: "sun", tempC: 24, humidityPct: 42, windKph: 16, windDir: "S", dewFactor: "Low" }
    ]
  }
};

export interface FixtureDefinition {
  id: string;
  title: string;
  shortTitle: string;
  seriesLabel: string;
  formatLabel: string;
  category: GenderCategory;
  teamACode: string;
  teamBCode: string;
  venueKey: keyof typeof VENUES;
  initialAttendancePct: number;
}

/**
 * Real International Men's & Women's fixtures.
 * `demo` is ALWAYS preserved as the flagship always-live match ID for the evaluation contract.
 */
export const INTERNATIONAL_FIXTURES: FixtureDefinition[] = [
  {
    id: "demo",
    title: "India vs Australia",
    shortTitle: "IND vs AUS",
    seriesLabel: "Men's T20I Series · Match 1",
    formatLabel: "Men's T20I",
    category: "men",
    teamACode: "IND",
    teamBCode: "AUS",
    venueKey: "wankhede",
    initialAttendancePct: 0.89
  },
  {
    id: "ind-w-aus-w",
    title: "India Women vs Australia Women",
    shortTitle: "IND-W vs AUS-W",
    seriesLabel: "Women's T20I Series · Match 1",
    formatLabel: "Women's T20I",
    category: "women",
    teamACode: "IND-W",
    teamBCode: "AUS-W",
    venueKey: "dypatil",
    initialAttendancePct: 0.86
  },
  {
    id: "eng-sa",
    title: "England vs South Africa",
    shortTitle: "ENG vs SA",
    seriesLabel: "Men's T20I Classic",
    formatLabel: "Men's T20I",
    category: "men",
    teamACode: "ENG",
    teamBCode: "SA",
    venueKey: "lords",
    initialAttendancePct: 0.92
  },
  {
    id: "eng-w-nz-w",
    title: "England Women vs New Zealand Women",
    shortTitle: "ENG-W vs NZ-W",
    seriesLabel: "Women's T20I Series",
    formatLabel: "Women's T20I",
    category: "women",
    teamACode: "ENG-W",
    teamBCode: "NZ-W",
    venueKey: "edenpark",
    initialAttendancePct: 0.78
  }
];

export const DEMO_MATCH_META = {
  id: "demo",
  title: "India vs Australia",
  shortTitle: "IND vs AUS",
  venue: "Wankhede Stadium, Mumbai, India",
  teamA: MENS_TEAMS.IND.name,
  teamAShort: MENS_TEAMS.IND.shortName,
  teamB: MENS_TEAMS.AUS.name,
  teamBShort: MENS_TEAMS.AUS.shortName,
  category: "men" as GenderCategory
};

export function getFixtureById(matchId: string): FixtureDefinition {
  return INTERNATIONAL_FIXTURES.find((f) => f.id === matchId) || INTERNATIONAL_FIXTURES[0];
}

export function generateMatchContext(fixture: FixtureDefinition, seed = Math.random()): MatchContext {
  const teamA = ALL_TEAMS[fixture.teamACode];
  const teamB = ALL_TEAMS[fixture.teamBCode];
  const venue = VENUES[fixture.venueKey];

  const winnerIsA = (seed * 100) % 2 < 1;
  const decision: "bat" | "bowl" = Math.random() < 0.52 ? "bat" : "bowl";
  const call: "Heads" | "Tails" = Math.random() < 0.5 ? "Heads" : "Tails";
  const winner = winnerIsA ? teamA : teamB;
  const loser = winnerIsA ? teamB : teamA;

  const battingFirstKey: "teamA" | "teamB" =
    decision === "bat" ? (winnerIsA ? "teamA" : "teamB") : winnerIsA ? "teamB" : "teamA";

  const nowIso = new Date().toISOString();
  const toss: TossInfo = {
    winner: winner.name,
    winnerShort: winner.shortName,
    loser: loser.name,
    loserShort: loser.shortName,
    call,
    decision,
    summary: `${winner.name} won the toss and elected to ${decision} first.`,
    decidedAt: nowIso
  };

  const preset = venue.weatherPresets[Math.floor(Math.random() * venue.weatherPresets.length)];
  const tempJitter = Math.floor(Math.random() * 3) - 1;
  const weather: WeatherInfo = {
    ...preset,
    tempC: preset.tempC + tempJitter,
    pitchReport: venue.pitchReport,
    source: "simulated"
  };

  const fillJitter = (Math.random() - 0.5) * 0.08;
  const fillPct = Math.max(0.68, Math.min(0.95, fixture.initialAttendancePct + fillJitter));
  const baseAttendance = Math.round(venue.capacity * fillPct);

  return {
    category: fixture.category,
    formatLabel: fixture.formatLabel,
    seriesLabel: fixture.seriesLabel,
    venue: venue.name,
    city: venue.city,
    capacity: venue.capacity,
    baseAttendance,
    toss,
    weather,
    battingFirstKey,
    declaredAt: nowIso,
    teamAXI: teamA.xi,
    teamBXI: teamB.xi
  };
}

export function getSquadsForInnings(
  match: Pick<MatchRecord, "teamA" | "teamB" | "context">,
  innings: number
): { batting: TeamSquad; bowling: TeamSquad } {
  const teamA = findTeamByName(match.teamA) || MENS_TEAMS.IND;
  const teamB = findTeamByName(match.teamB) || MENS_TEAMS.AUS;
  const battingFirstIsA = (match.context?.battingFirstKey ?? "teamA") === "teamA";

  const firstTeam = battingFirstIsA ? teamA : teamB;
  const secondTeam = battingFirstIsA ? teamB : teamA;

  if (innings === 1) {
    return { batting: firstTeam, bowling: secondTeam };
  }
  return { batting: secondTeam, bowling: firstTeam };
}

/**
 * Backward-compatible helper for unit tests calling with just innings number.
 */
export function getSquadForInnings(innings: number): { batting: TeamSquad; bowling: TeamSquad } {
  if (innings === 1) {
    return { batting: MENS_TEAMS.IND, bowling: MENS_TEAMS.AUS };
  }
  return { batting: MENS_TEAMS.AUS, bowling: MENS_TEAMS.IND };
}
