import type { PlayerProfile } from "../types";

export interface PastInningForm {
  opponent: string;
  runs: number;
  balls: number;
  notOut?: boolean;
  wickets?: number;
  runsConceded?: number;
  overs?: string;
}

export interface RichPlayerStats {
  name: string;
  teamName: string;
  teamShort: string;
  role: PlayerProfile["role"];
  isCaptain?: boolean;
  isWicketKeeper?: boolean;
  isWoman: boolean;
  jerseyNumber: number;
  battingStyle: string;
  bowlingStyle: string;
  matches: number;
  runs: number;
  average: number;
  strikeRate: number;
  highScore: string;
  fifties: number;
  hundreds: number;
  wickets: number;
  economy: number;
  bestBowling: string;
  last10Form: PastInningForm[];
  recentAvg: number;
  recentBest: string;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seededRand(seed: number): () => number {
  let s = seed || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const OPPONENTS_MEN = ["AUS", "ENG", "SA", "NZ", "PAK", "WI", "SL", "BAN"];
const OPPONENTS_WOMEN = ["AUS-W", "ENG-W", "SA-W", "NZ-W", "WI-W", "SL-W", "PAK-W"];

const FAMOUS_JERSEYS: Record<string, number> = {
  "Rohit Sharma": 45,
  "Virat Kohli": 18,
  "Jasprit Bumrah": 93,
  "Suryakumar Yadav": 63,
  "Hardik Pandya": 33,
  "Rishabh Pant": 17,
  "Ravindra Jadeja": 8,
  "Yashasvi Jaiswal": 64,
  "Axar Patel": 20,
  "Kuldeep Yadav": 23,
  "Arshdeep Singh": 2,
  "Smriti Mandhana": 18,
  "Harmanpreet Kaur": 7,
  "Shafali Verma": 17,
  "Jemimah Rodrigues": 5,
  "Richa Ghosh": 13,
  "Deepti Sharma": 6,
  "Renuka Singh": 10,
  "Travis Head": 62,
  "Mitchell Marsh": 8,
  "David Warner": 31,
  "Glenn Maxwell": 32,
  "Pat Cummins": 30,
  "Mitchell Starc": 56,
  "Adam Zampa": 88,
  "Josh Hazlewood": 38,
  "Alyssa Healy": 77,
  "Ellyse Perry": 8,
  "Beth Mooney": 6,
  "Ashleigh Gardner": 63,
  "Jos Buttler": 63,
  "Phil Salt": 61,
  "Jofra Archer": 22,
  "Adil Rashid": 95,
  "Nat Sciver-Brunt": 39,
  "Heather Knight": 5,
  "Sophie Ecclestone": 19,
  "Quinton de Kock": 12,
  "Aiden Markram": 4,
  "Kagiso Rabada": 25,
  "Laura Wolvaardt": 14,
  "Marizanne Kapp": 7,
  "Amelia Kerr": 48,
  "Sophie Devine": 77
};

const LEFT_HAND_BATTERS = new Set([
  "Yashasvi Jaiswal",
  "Rishabh Pant",
  "Ravindra Jadeja",
  "Axar Patel",
  "Travis Head",
  "David Warner",
  "Smriti Mandhana",
  "Deepti Sharma",
  "Beth Mooney",
  "Quinton de Kock",
  "Devon Conway",
  "Rachin Ravindra",
  "Sophie Molineux",
  "Alice Capsey"
]);

export function getPlayerVisualSeed(name: string): {
  skinTone: string;
  hairColor: string;
  hairVariant: number;
  jerseyNumber: number;
} {
  const h = hashString(name);
  const skins = ["#f1c27d", "#e0ac69", "#c68642", "#d89c6a", "#f5cfa0", "#8d5524"];
  const hairs = ["#18181b", "#27272a", "#3f2e21", "#5b3a1e", "#1c1917"];
  return {
    skinTone: skins[h % skins.length],
    hairColor: hairs[(h >> 3) % hairs.length],
    hairVariant: (h >> 6) % 3,
    jerseyNumber: FAMOUS_JERSEYS[name] ?? ((h % 97) + 1)
  };
}

/**
 * Generates deterministic, realistic T20I career stats and past-10-innings form
 * for any player in the Men's or Women's international squads.
 * Clearly tagged as simulated career baseline in the UI.
 */
export function buildRichPlayerStats(
  name: string,
  teamName: string,
  teamShort: string,
  profile?: PlayerProfile
): RichPlayerStats {
  const role = profile?.role ?? "BAT";
  const isWoman = teamShort.endsWith("-W");
  const rand = seededRand(hashString(`${name}:${teamShort}`));

  const isBowler = role === "BOWL";
  const isAllRounder = role === "AR";
  const matches = Math.round(isBowler ? 28 + rand() * 58 : 34 + rand() * 88);

  const avgBase = isBowler ? 11 + rand() * 7 : isAllRounder ? 22 + rand() * 11 : 28 + rand() * 16;
  const srBase = isWoman
    ? isBowler
      ? 92 + rand() * 20
      : 112 + rand() * 26
    : isBowler
      ? 105 + rand() * 25
      : 126 + rand() * 28;

  const runs = Math.round(matches * (isBowler ? 5 : isAllRounder ? 17 : 26) * (0.85 + rand() * 0.35));
  const fifties = isBowler ? 0 : Math.max(1, Math.round(runs / (isAllRounder ? 450 : 280)));
  const hundreds = role === "BAT" && rand() > 0.42 ? Math.round(1 + rand() * 3) : 0;
  const hsNum = isBowler
    ? Math.round(16 + rand() * 22)
    : hundreds > 0
      ? Math.round(101 + rand() * 26)
      : Math.round(62 + rand() * 34);

  const wickets = isBowler
    ? Math.round(matches * (1.05 + rand() * 0.45))
    : isAllRounder
      ? Math.round(matches * (0.45 + rand() * 0.42))
      : 0;
  const economy = isBowler
    ? Number((isWoman ? 5.6 + rand() * 1.4 : 6.8 + rand() * 1.6).toFixed(2))
    : isAllRounder
      ? Number((isWoman ? 6.2 + rand() * 1.5 : 7.5 + rand() * 1.7).toFixed(2))
      : 0;
  const bestW = isBowler ? Math.min(5, 3 + Math.floor(rand() * 3)) : isAllRounder ? 2 + Math.floor(rand() * 2) : 0;
  const bestR = isBowler || isAllRounder ? Math.round(12 + rand() * 16) : 0;

  // Build last 10 innings form
  const opponents = (isWoman ? OPPONENTS_WOMEN : OPPONENTS_MEN).filter((o) => o !== teamShort);
  const last10Form: PastInningForm[] = [];
  let sumRuns = 0;
  let maxRuns = 0;
  let sumWkts = 0;

  for (let i = 0; i < 10; i++) {
    const opp = opponents[Math.floor(rand() * opponents.length)];
    const r = rand();
    let score = 0;
    let balls = 0;
    if (isBowler) {
      score = Math.floor(rand() * 16);
      balls = Math.max(2, Math.round(score / (0.9 + rand() * 0.7)));
    } else if (isAllRounder) {
      score = r < 0.2 ? Math.floor(rand() * 12) : r < 0.75 ? Math.round(14 + rand() * 28) : Math.round(42 + rand() * 38);
      balls = Math.max(3, Math.round(score / (srBase / 100) * (0.85 + rand() * 0.3)));
    } else {
      score = r < 0.18 ? Math.floor(rand() * 10) : r < 0.65 ? Math.round(14 + rand() * 32) : r < 0.92 ? Math.round(48 + rand() * 38) : Math.round(86 + rand() * 26);
      balls = Math.max(4, Math.round(score / (srBase / 100) * (0.85 + rand() * 0.3)));
    }
    const notOut = rand() < 0.24;
    const wicketsInInn = isBowler
      ? Math.floor(rand() * 4)
      : isAllRounder
        ? rand() < 0.6
          ? Math.floor(rand() * 3)
          : 0
        : undefined;
    const runsConc = wicketsInInn !== undefined ? Math.round(14 + rand() * 26) : undefined;
    const ovStr = wicketsInInn !== undefined ? (isBowler ? "4.0" : `${2 + Math.floor(rand() * 2)}.0`) : undefined;

    sumRuns += score;
    if (score > maxRuns) maxRuns = score;
    if (wicketsInInn) sumWkts += wicketsInInn;

    last10Form.push({
      opponent: opp,
      runs: score,
      balls,
      notOut,
      wickets: wicketsInInn,
      runsConceded: runsConc,
      overs: ovStr
    });
  }

  return {
    name,
    teamName,
    teamShort,
    role,
    isCaptain: profile?.isCaptain,
    isWicketKeeper: profile?.isWicketKeeper,
    isWoman,
    jerseyNumber: getPlayerVisualSeed(name).jerseyNumber,
    battingStyle: LEFT_HAND_BATTERS.has(name) ? "Left-hand bat" : "Right-hand bat",
    bowlingStyle: profile?.bowlingStyle || (isBowler ? "Pace / Spin" : "Part-time"),
    matches,
    runs,
    average: Number(avgBase.toFixed(1)),
    strikeRate: Number(srBase.toFixed(1)),
    highScore: rand() < 0.4 ? `${hsNum}*` : String(hsNum),
    fifties,
    hundreds,
    wickets,
    economy,
    bestBowling: wickets > 0 ? `${bestW}/${bestR}` : "—",
    last10Form,
    recentAvg: isBowler ? Number((sumWkts / 10).toFixed(1)) : Number((sumRuns / 10).toFixed(1)),
    recentBest: isBowler
      ? (() => {
          const b = [...last10Form].sort((x, y) => (y.wickets ?? 0) - (x.wickets ?? 0) || (x.runsConceded ?? 99) - (y.runsConceded ?? 99))[0];
          return `${b.wickets ?? 0}/${b.runsConceded ?? 0}`;
        })()
      : String(maxRuns)
  };
}
