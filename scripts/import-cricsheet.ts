/**
 * Optional Cricsheet JSON Importer (https://cricsheet.org)
 *
 * Imports official open-source ball-by-ball cricket match JSON files directly
 * into Krikbuzz Live's `match_history` database table (SQLite or PostgreSQL).
 *
 * Usage:
 *   1. Download any match JSON (or unzip a bundle) from https://cricsheet.org/downloads/
 *   2. Run:
 *      npx tsx scripts/import-cricsheet.ts ./path/to/match.json
 */

import fs from "node:fs";
import path from "node:path";
import { createRepository } from "../server/src/db/index.js";
import type { GenderCategory, HistoryInningsSummary, MatchFormat, MatchHistoryRecord } from "../server/src/types.js";

interface CricsheetDelivery {
  batter: string;
  bowler: string;
  runs: { batter: number; extras: number; total: number };
  extras?: Record<string, number>;
  wickets?: Array<{ player_out: string; kind: string }>;
}

interface CricsheetMatch {
  info: {
    match_type: string;
    gender: "male" | "female";
    teams: [string, string];
    dates: string[];
    venue?: string;
    city?: string;
    event?: { name?: string };
    toss?: { winner: string; decision: string };
    player_of_match?: string[];
    outcome?: {
      winner?: string;
      by?: { runs?: number; wickets?: number };
      result?: string;
    };
  };
  innings: Array<{
    team: string;
    overs: Array<{ over: number; deliveries: CricsheetDelivery[] }>;
  }>;
}

function shortCode(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words.map((w) => w[0]).join("").slice(0, 4).toUpperCase();
}

function summarizeInnings(inn: CricsheetMatch["innings"][number]): HistoryInningsSummary {
  let runs = 0;
  let wickets = 0;
  let legalBalls = 0;
  const batters = new Map<string, { name: string; runs: number; balls: number; fours: number; sixes: number }>();
  const bowlers = new Map<string, { name: string; legalBalls: number; runs: number; wickets: number }>();

  for (const ov of inn.overs) {
    for (const d of ov.deliveries) {
      runs += d.runs.total;
      const isWide = Boolean(d.extras?.wides);
      const isNoBall = Boolean(d.extras?.noballs);
      const isLegal = !isWide && !isNoBall;
      if (isLegal) legalBalls += 1;

      const bat = batters.get(d.batter) ?? { name: d.batter, runs: 0, balls: 0, fours: 0, sixes: 0 };
      bat.runs += d.runs.batter;
      if (!isWide) bat.balls += 1;
      if (d.runs.batter === 4) bat.fours += 1;
      if (d.runs.batter === 6) bat.sixes += 1;
      batters.set(d.batter, bat);

      const bowl = bowlers.get(d.bowler) ?? { name: d.bowler, legalBalls: 0, runs: 0, wickets: 0 };
      if (isLegal) bowl.legalBalls += 1;
      if (!d.extras?.byes && !d.extras?.legbyes) bowl.runs += d.runs.total;
      if (d.wickets) {
        for (const w of d.wickets) {
          wickets += 1;
          if (w.kind !== "run out") bowl.wickets += 1;
        }
      }
      bowlers.set(d.bowler, bowl);
    }
  }

  return {
    team: inn.team,
    short: shortCode(inn.team),
    runs,
    wickets,
    overs: `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`,
    topBatters: [...batters.values()].sort((a, b) => b.runs - a.runs).slice(0, 4),
    topBowlers: [...bowlers.values()]
      .filter((b) => b.legalBalls > 0)
      .sort((a, b) => b.wickets - a.wickets || a.runs - b.runs)
      .slice(0, 3)
      .map((b) => ({
        name: b.name,
        overs: `${Math.floor(b.legalBalls / 6)}.${b.legalBalls % 6}`,
        runs: b.runs,
        wickets: b.wickets
      }))
  };
}

function mapFormat(raw: string, eventName = ""): MatchFormat {
  const mt = raw.toLowerCase();
  const ev = eventName.toLowerCase();
  if (ev.includes("indian premier league")) return "ipl";
  if (ev.includes("big bash")) return "bbl";
  if (ev.includes("sa20")) return "sa20";
  if (mt.includes("test")) return "test";
  if (mt.includes("odi")) return "odi";
  return "t20i";
}

async function main() {
  const targetPath = process.argv[2];
  if (!targetPath) {
    console.error("Usage: npx tsx scripts/import-cricsheet.ts <path-to-match.json-or-dir>");
    process.exit(1);
  }

  const stat = fs.statSync(targetPath);
  const files = stat.isDirectory()
    ? fs.readdirSync(targetPath).filter((f) => f.endsWith(".json")).map((f) => path.join(targetPath, f))
    : [targetPath];

  const repo = await createRepository();
  let imported = 0;

  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(file, "utf-8")) as CricsheetMatch;
    if (!data.info?.teams || data.innings.length === 0) continue;

    const [teamA, teamB] = data.info.teams;
    const category: GenderCategory = data.info.gender === "female" ? "women" : "men";
    const format = mapFormat(data.info.match_type, data.info.event?.name);
    const inn1 = summarizeInnings(data.innings[0]);
    const inn2 = data.innings[1] ? summarizeInnings(data.innings[1]) : null;
    const winner = data.info.outcome?.winner;
    const resultText = winner
      ? data.info.outcome?.by?.runs
        ? `${winner} won by ${data.info.outcome.by.runs} runs`
        : data.info.outcome?.by?.wickets
          ? `${winner} won by ${data.info.outcome.by.wickets} wickets`
          : `${winner} won`
      : data.info.outcome?.result || "Match completed";

    const pom = data.info.player_of_match?.[0] || inn1.topBatters[0]?.name || teamA;
    const record: MatchHistoryRecord = {
      id: `cricsheet-${path.basename(file, ".json")}`,
      matchId: "cricsheet",
      loopNumber: 0,
      title: `${teamA} vs ${teamB}`,
      shortTitle: `${shortCode(teamA)} vs ${shortCode(teamB)}`,
      seriesLabel: data.info.event?.name || `${data.info.match_type} Match`,
      format,
      category,
      venue: [data.info.venue, data.info.city].filter(Boolean).join(", ") || "International Venue",
      teamA,
      teamAShort: shortCode(teamA),
      teamB,
      teamBShort: shortCode(teamB),
      tossSummary: data.info.toss
        ? `${data.info.toss.winner} won the toss and elected to ${data.info.toss.decision} first.`
        : "",
      resultText,
      winnerShort: winner ? shortCode(winner) : null,
      playerOfMatch: pom,
      playerOfMatchShort: shortCode(winner || teamA),
      attendance: 0,
      capacity: 0,
      weatherSummary: "",
      innings1: inn1,
      innings2: inn2,
      highlights: [
        inn1.topBatters[0]
          ? `${inn1.topBatters[0].name} scored ${inn1.topBatters[0].runs} (${inn1.topBatters[0].balls}) for ${inn1.team}.`
          : `${inn1.team} posted ${inn1.runs}/${inn1.wickets}.`,
        inn2?.topBatters[0]
          ? `${inn2.topBatters[0].name} scored ${inn2.topBatters[0].runs} (${inn2.topBatters[0].balls}) for ${inn2.team}.`
          : resultText,
        `Player of the Match: ${pom}`
      ],
      source: "archive",
      playedAt: new Date(data.info.dates[0] || Date.now()).toISOString()
    };

    await repo.insertMatchHistory(record);
    imported += 1;
  }

  await repo.close();
  console.log(`✅ Imported ${imported} official Cricsheet match(es) into match_history.`);
}

main().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
