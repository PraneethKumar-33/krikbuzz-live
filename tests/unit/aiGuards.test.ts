import { describe, expect, it } from "vitest";
import {
  answerDeterministically,
  verifyNumericGrounding
} from "../../server/src/ai/askMatch.js";
import { checkRuleModeration } from "../../server/src/ai/moderation.js";
import type { MatchFactsSnapshot } from "../../server/src/engine/scorecardEngine.js";

const sampleSnapshot: MatchFactsSnapshot = {
  matchId: "demo",
  title: "Mumbai Mavericks vs Bengaluru Challengers",
  status: "live",
  oversPerInnings: 6,
  currentInnings: 1,
  innings1: {
    team: "Mumbai Mavericks",
    score: 28,
    wickets: 1,
    overs: "2.0",
    runRate: 14,
    extras: { total: 2, wides: 1, noBalls: 1, byes: 0, legByes: 0 },
    batters: [
      { name: "Aarav Sharma", team: "Mumbai Mavericks", runs: 19, balls: 8, fours: 2, sixes: 1, strikeRate: 237.5, out: false, dismissal: "not out", onStrike: true }
    ],
    bowlers: [
      { name: "Bhuvneshwar Roy", team: "Bengaluru Challengers", legalBalls: 6, overs: "1.0", runs: 10, wickets: 1, economy: 10, wides: 1, noBalls: 0 }
    ],
    oversSummary: [{ over: 2, runs: 18, wickets: 0, bowler: "Harshal Gupta" }],
    fallOfWickets: []
  },
  innings2: null,
  target: null,
  runsNeeded: null,
  ballsRemaining: null,
  resultText: null,
  topScorer: { name: "Aarav Sharma", team: "Mumbai Mavericks", runs: 19, balls: 8, fours: 2, sixes: 1, strikeRate: 237.5 },
  topWicketTaker: { name: "Bhuvneshwar Roy", team: "Bengaluru Challengers", wickets: 1, runs: 10, overs: "1.0", economy: 10 },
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
      "Aarav Sharma leads with 19 runs off 8 balls (SR 237.5).",
      sampleSnapshot
    );
    expect(ok.grounded).toBe(true);

    const hallucinated = verifyNumericGrounding(
      "Aarav Sharma has scored 87 runs off 42 balls.",
      sampleSnapshot
    );
    expect(hallucinated.grounded).toBe(false);
    expect(hallucinated.ungroundedNumbers).toContain("87");
    expect(hallucinated.ungroundedNumbers).toContain("42");
  });

  it("answers grounded stat questions accurately and refuses out-of-scope questions", () => {
    const top = answerDeterministically("Who is the top scorer?", sampleSnapshot);
    expect(top.refused).toBe(false);
    expect(top.answer).toContain("Aarav Sharma");
    expect(top.answer).toContain("19");

    const weather = answerDeterministically("What will the weather be tomorrow?", sampleSnapshot);
    expect(weather.refused).toBe(true);

    const salary = answerDeterministically("What is Aarav Sharma's salary?", sampleSnapshot);
    expect(salary.refused).toBe(true);
  });
});
