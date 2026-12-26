import { describe, expect, it } from "vitest";
import {
  answerDeterministically,
  verifyNumericGrounding
} from "../../server/src/ai/askMatch.js";
import { checkRuleModeration } from "../../server/src/ai/moderation.js";
import type { MatchFactsSnapshot } from "../../server/src/engine/scorecardEngine.js";

const sampleSnapshot: MatchFactsSnapshot = {
  matchId: "demo",
  title: "India vs Australia",
  category: "men",
  status: "live",
  oversPerInnings: 6,
  currentInnings: 1,
  toss: "India won the toss and elected to bat first.",
  venue: "Wankhede Stadium, Mumbai, India",
  capacity: 33108,
  attendance: 29400,
  fillPercent: 88.8,
  weather: {
    condition: "Humid & Clear",
    tempC: 29,
    humidityPct: 74,
    windKph: 16,
    dewFactor: "High",
    pitchReport: "Good bounce with sea-breeze swing early."
  },
  winProbability: {
    teamA: "India",
    teamAShort: "IND",
    teamAPct: 64,
    teamB: "Australia",
    teamBShort: "AUS",
    teamBPct: 36,
    favored: "IND",
    favoredPct: 64,
    note: "India above par pace"
  },
  teamACaptain: "Rohit Sharma",
  teamBCaptain: "Mitchell Marsh",
  teamAXI: ["Rohit Sharma", "Yashasvi Jaiswal"],
  teamBXI: ["Travis Head", "Mitchell Marsh"],
  innings1: {
    team: "India",
    score: 28,
    wickets: 1,
    overs: "2.0",
    runRate: 14,
    extras: { total: 2, wides: 1, noBalls: 1, byes: 0, legByes: 0 },
    batters: [
      { name: "Rohit Sharma", team: "India", runs: 19, balls: 8, fours: 2, sixes: 1, strikeRate: 237.5, out: false, dismissal: "not out", onStrike: true }
    ],
    bowlers: [
      { name: "Mitchell Starc", team: "Australia", legalBalls: 6, overs: "1.0", runs: 10, wickets: 1, economy: 10, wides: 1, noBalls: 0 }
    ],
    oversSummary: [{ over: 2, runs: 18, wickets: 0, bowler: "Pat Cummins" }],
    fallOfWickets: []
  },
  innings2: null,
  target: null,
  runsNeeded: null,
  ballsRemaining: null,
  resultText: null,
  topScorer: { name: "Rohit Sharma", team: "India", runs: 19, balls: 8, fours: 2, sixes: 1, strikeRate: 237.5 },
  topWicketTaker: { name: "Mitchell Starc", team: "Australia", wickets: 1, runs: 10, overs: "1.0", economy: 10 },
  totalFours: 2,
  totalSixes: 1,
  totalWickets: 1,
  totalBallsRecorded: 14,
  recentBalls: []
};

describe("AI safety & grounding guards", () => {
  it("blocks abusive chat messages immediately via deterministic rules", () => {
    expect(checkRuleModeration("What a brilliant six!")).toBeNull();
    expect(checkRuleModeration("You are a complete asshole")).toMatchObject({ allowed: false });
    expect(checkRuleModeration("free money click here now")).toMatchObject({ allowed: false });
  });

  it("catches hallucinated numbers not present in match facts snapshot", () => {
    const ok = verifyNumericGrounding(
      "Rohit Sharma leads with 19 runs off 8 balls (SR 237.5).",
      sampleSnapshot
    );
    expect(ok.grounded).toBe(true);

    const hallucinated = verifyNumericGrounding(
      "Rohit Sharma has scored 87 runs off 42 balls.",
      sampleSnapshot
    );
    expect(hallucinated.grounded).toBe(false);
    expect(hallucinated.ungroundedNumbers).toContain("87");
    expect(hallucinated.ungroundedNumbers).toContain("42");
  });

  it("answers grounded match, toss, weather, venue, and win probability questions accurately", () => {
    expect(answerDeterministically("Who is the top scorer?", sampleSnapshot).answer).toContain("Rohit Sharma");
    expect(answerDeterministically("Who won the toss?", sampleSnapshot).answer).toContain("India won the toss");
    expect(answerDeterministically("What is the weather?", sampleSnapshot).answer).toContain("29°C");
    expect(answerDeterministically("Stadium capacity?", sampleSnapshot).answer).toContain("33,108");
    expect(answerDeterministically("Win probability?", sampleSnapshot).answer).toContain("64%");

    const futureWeather = answerDeterministically("What will the weather be tomorrow?", sampleSnapshot);
    expect(futureWeather.refused).toBe(true);

    const salary = answerDeterministically("What is Rohit Sharma's salary?", sampleSnapshot);
    expect(salary.refused).toBe(true);
  });
});
