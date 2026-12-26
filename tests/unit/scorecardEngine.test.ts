import { describe, expect, it } from "vitest";
import {
  buildFactsSnapshot,
  buildMatchScorecard,
  calcRunRate,
  classifyBucket,
  computeAttendance,
  computeInningsScorecard,
  computeWinProbability,
  formatOvers,
  isLegalDelivery
} from "../../server/src/engine/scorecardEngine.js";
import { generateMatchContext, getFixtureById } from "../../server/src/engine/teams.js";
import type { BallRecord, MatchRecord } from "../../server/src/types.js";

function makeBall(overrides: Partial<BallRecord>): BallRecord {
  const seq = overrides.seq ?? 1;
  const extraType = overrides.extraType ?? null;
  const isLegal = overrides.isLegal ?? isLegalDelivery(extraType);
  const runsOffBat = overrides.runsOffBat ?? 0;
  const extraRuns = overrides.extraRuns ?? 0;
  return {
    id: `b-${seq}`,
    matchId: "demo",
    loopNumber: 1,
    seq,
    innings: 1,
    over: 1,
    ballInOver: seq,
    isLegal,
    battingTeam: "India",
    bowlingTeam: "Australia",
    batter: "Rohit Sharma",
    nonStriker: "Yashasvi Jaiswal",
    bowler: "Mitchell Starc",
    runsOffBat,
    extraRuns,
    extraType,
    totalRuns: runsOffBat + extraRuns,
    isWicket: false,
    wicketType: null,
    dismissedBatter: null,
    scoreAfter: 0,
    wicketsAfter: 0,
    legalBallsAfter: 0,
    oversDisplay: "0.0",
    runRate: 0,
    commentary: null,
    commentarySource: null,
    createdAt: new Date().toISOString(),
    ...overrides
  };
}

describe("scorecardEngine", () => {
  it("formats overs using legal balls only", () => {
    expect(formatOvers(0)).toBe("0.0");
    expect(formatOvers(1)).toBe("0.1");
    expect(formatOvers(5)).toBe("0.5");
    expect(formatOvers(6)).toBe("1.0");
    expect(formatOvers(14)).toBe("2.2");
  });

  it("calculates run rate safely", () => {
    expect(calcRunRate(0, 0)).toBe(0);
    expect(calcRunRate(12, 6)).toBe(12);
    expect(calcRunRate(10, 4)).toBe(15);
    expect(calcRunRate(13, 7)).toBe(11.14);
  });

  it("classifies prediction buckets accurately", () => {
    expect(classifyBucket(0)).toBe("0-5");
    expect(classifyBucket(5)).toBe("0-5");
    expect(classifyBucket(6)).toBe("6-10");
    expect(classifyBucket(10)).toBe("6-10");
    expect(classifyBucket(11)).toBe("11+");
    expect(classifyBucket(24)).toBe("11+");
  });

  it("does not increment legal balls on wides and no-balls, while still counting runs", () => {
    const balls: BallRecord[] = [
      makeBall({ seq: 1, runsOffBat: 4 }),
      makeBall({ seq: 2, extraType: "wide", extraRuns: 1, runsOffBat: 0, isLegal: false }),
      makeBall({ seq: 3, extraType: "no_ball", extraRuns: 1, runsOffBat: 2, isLegal: false }),
      makeBall({ seq: 4, extraType: "bye", extraRuns: 1, runsOffBat: 0, isLegal: true }),
      makeBall({ seq: 5, isWicket: true, wicketType: "bowled", dismissedBatter: "Rohit Sharma" })
    ];

    const inn = computeInningsScorecard(1, balls, 6);
    expect(inn.runs).toBe(9);
    expect(inn.legalBalls).toBe(3);
    expect(inn.overs).toBe("0.3");
    expect(inn.wickets).toBe(1);
    expect(inn.extras.wides).toBe(1);
    expect(inn.extras.noBalls).toBe(1);
    expect(inn.extras.byes).toBe(1);
    expect(inn.extras.total).toBe(3);
    expect(inn.runRate).toBe(18);
  });

  it("builds consistent facts snapshot including toss, venue, weather, attendance, and win probability", () => {
    const fixture = getFixtureById("demo");
    const ctx = generateMatchContext(fixture, 0.01);
    const match: MatchRecord = {
      id: "demo",
      title: "India vs Australia",
      shortTitle: "IND vs AUS",
      venue: "Wankhede Stadium, Mumbai, India",
      teamA: "India",
      teamAShort: "IND",
      teamB: "Australia",
      teamBShort: "AUS",
      category: "men",
      format: "t20i",
      oversPerInnings: 6,
      status: "live",
      loopNumber: 1,
      currentInnings: 1,
      lastSeq: 3,
      inningsSummaries: [],
      context: ctx,
      updatedAt: new Date().toISOString()
    };
    const balls: BallRecord[] = [
      makeBall({ seq: 1, batter: "Rohit Sharma", runsOffBat: 6, oversDisplay: "0.1" }),
      makeBall({ seq: 2, batter: "Rohit Sharma", runsOffBat: 4, oversDisplay: "0.2" }),
      makeBall({ seq: 3, batter: "Yashasvi Jaiswal", isWicket: true, wicketType: "caught", dismissedBatter: "Yashasvi Jaiswal", oversDisplay: "0.3" })
    ];

    const sc = buildMatchScorecard(match, balls);
    const snap = buildFactsSnapshot(match, sc, balls);
    expect(snap.topScorer?.name).toBe("Rohit Sharma");
    expect(snap.topScorer?.runs).toBe(10);
    expect(snap.topWicketTaker?.name).toBe("Mitchell Starc");
    expect(snap.toss).toContain("won the toss");
    expect(snap.capacity).toBe(33108);
    expect(snap.weather?.tempC).toBeGreaterThan(0);
    expect(snap.teamAXI.length).toBe(11);
    expect(snap.teamBXI.length).toBe(11);
    expect(sc.winProbability.teamAPct + sc.winProbability.teamBPct).toBe(100);

    const att = computeAttendance(match, 20);
    expect(att && att.attendance <= att.capacity).toBe(true);
  });

  it("shifts win probability cleanly when chasing team wins", () => {
    const match = {
      teamA: "India Women",
      teamAShort: "IND-W",
      teamB: "Australia Women",
      teamBShort: "AUS-W",
      category: "women" as const,
      oversPerInnings: 6,
      context: { ...generateMatchContext(getFixtureById("ind-w-aus-w")), battingFirstKey: "teamA" as const }
    };
    const inn1 = computeInningsScorecard(1, [makeBall({ seq: 1, runsOffBat: 6 })], 6);
    const inn1Done = { ...inn1, completed: true, runs: 50, legalBalls: 36 };
    const inn2Won = { ...inn1, innings: 2, battingTeam: "Australia Women", bowlingTeam: "India Women", runs: 51, legalBalls: 28, completed: false };

    const wp = computeWinProbability(match, inn1Done, inn2Won, "Australia Women won by 10 wickets");
    expect(wp.teamBPct).toBe(100);
    expect(wp.teamAPct).toBe(0);
  });
});
