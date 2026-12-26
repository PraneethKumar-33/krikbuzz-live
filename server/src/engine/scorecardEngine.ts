import type {
  BallRecord,
  BatterStats,
  BowlerStats,
  ExtraType,
  InningsScorecard,
  InningsSummary,
  MatchRecord,
  MatchScorecard,
  OverBreakdown,
  PredictionBucket
} from "../types.js";
import { getSquadForInnings } from "./teams.js";

export function isLegalDelivery(extraType: ExtraType): boolean {
  return extraType !== "wide" && extraType !== "no_ball";
}

export function formatOvers(legalBalls: number): string {
  const completed = Math.floor(legalBalls / 6);
  const rem = legalBalls % 6;
  return `${completed}.${rem}`;
}

export function calcRunRate(runs: number, legalBalls: number): number {
  if (legalBalls <= 0) return 0;
  return Number(((runs * 6) / legalBalls).toFixed(2));
}

export function formatBallLabel(ball: Pick<BallRecord, "isWicket" | "extraType" | "totalRuns" | "runsOffBat" | "extraRuns">): string {
  if (ball.isWicket) return "W";
  if (ball.extraType === "wide") return ball.extraRuns > 1 ? `${ball.extraRuns}Wd` : "Wd";
  if (ball.extraType === "no_ball") {
    return ball.runsOffBat > 0 ? `${ball.runsOffBat}+Nb` : "Nb";
  }
  if (ball.extraType === "bye") return `${ball.totalRuns}B`;
  if (ball.extraType === "leg_bye") return `${ball.totalRuns}Lb`;
  return String(ball.totalRuns);
}

export function classifyBucket(runs: number): PredictionBucket {
  if (runs <= 5) return "0-5";
  if (runs <= 10) return "6-10";
  return "11+";
}

export function computeInningsScorecard(
  innings: number,
  balls: BallRecord[],
  oversPerInnings: number
): InningsScorecard {
  const { batting, bowling } = getSquadForInnings(innings);
  const inningsBalls = balls
    .filter((b) => b.innings === innings)
    .sort((a, b) => a.seq - b.seq);

  let runs = 0;
  let wickets = 0;
  let legalBalls = 0;
  const extras = { total: 0, wides: 0, noBalls: 0, byes: 0, legByes: 0 };

  const batterMap = new Map<string, BatterStats>();
  const bowlerMap = new Map<string, BowlerStats>();
  const overMap = new Map<number, OverBreakdown>();
  const fallOfWickets: Array<{ wicket: number; score: number; over: string; batter: string }> = [];

  const ensureBatter = (name: string): BatterStats => {
    let b = batterMap.get(name);
    if (!b) {
      b = {
        name,
        team: batting.name,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: 0,
        out: false,
        dismissal: "not out",
        onStrike: false
      };
      batterMap.set(name, b);
    }
    return b;
  };

  const ensureBowler = (name: string): BowlerStats => {
    let b = bowlerMap.get(name);
    if (!b) {
      b = {
        name,
        team: bowling.name,
        legalBalls: 0,
        overs: "0.0",
        runs: 0,
        wickets: 0,
        economy: 0,
        wides: 0,
        noBalls: 0
      };
      bowlerMap.set(name, b);
    }
    return b;
  };

  let striker = batting.batters[0];
  let nonStriker = batting.batters[1];
  let nextBatterIdx = 2;
  let currentBowler = bowling.bowlers[0];

  ensureBatter(striker);
  ensureBatter(nonStriker);

  for (const ball of inningsBalls) {
    striker = ball.batter;
    nonStriker = ball.nonStriker;
    currentBowler = ball.bowler;

    const bat = ensureBatter(ball.batter);
    ensureBatter(ball.nonStriker);
    const bowl = ensureBowler(ball.bowler);

    runs += ball.totalRuns;
    extras.total += ball.extraRuns;
    if (ball.extraType === "wide") {
      extras.wides += ball.extraRuns;
      bowl.wides += 1;
      bowl.runs += ball.totalRuns;
    } else if (ball.extraType === "no_ball") {
      extras.noBalls += ball.extraRuns;
      bowl.runs += ball.totalRuns;
      bat.balls += 1;
      bat.runs += ball.runsOffBat;
      if (ball.runsOffBat === 4) bat.fours += 1;
      if (ball.runsOffBat === 6) bat.sixes += 1;
      bowl.noBalls += 1;
    } else if (ball.extraType === "bye") {
      extras.byes += ball.extraRuns;
      bat.balls += 1;
    } else if (ball.extraType === "leg_bye") {
      extras.legByes += ball.extraRuns;
      bat.balls += 1;
    } else {
      bat.balls += 1;
      bat.runs += ball.runsOffBat;
      bowl.runs += ball.runsOffBat;
      if (ball.runsOffBat === 4) bat.fours += 1;
      if (ball.runsOffBat === 6) bat.sixes += 1;
    }

    if (ball.isLegal) {
      legalBalls += 1;
      bowl.legalBalls += 1;
    }

    bat.strikeRate = bat.balls > 0 ? Number(((bat.runs * 100) / bat.balls).toFixed(1)) : 0;
    bowl.overs = formatOvers(bowl.legalBalls);
    bowl.economy = calcRunRate(bowl.runs, bowl.legalBalls);

    let ov = overMap.get(ball.over);
    if (!ov) {
      ov = {
        innings,
        over: ball.over,
        runs: 0,
        wickets: 0,
        legalBalls: 0,
        complete: false,
        bucket: "0-5",
        bowler: ball.bowler,
        balls: []
      };
      overMap.set(ball.over, ov);
    }
    ov.runs += ball.totalRuns;
    if (ball.isWicket) ov.wickets += 1;
    if (ball.isLegal) ov.legalBalls += 1;
    ov.complete = ov.legalBalls >= 6;
    ov.bucket = classifyBucket(ov.runs);
    ov.balls.push({
      seq: ball.seq,
      label: formatBallLabel(ball),
      totalRuns: ball.totalRuns,
      isWicket: ball.isWicket,
      isLegal: ball.isLegal
    });

    if (ball.isWicket) {
      wickets += 1;
      if (ball.wicketType !== "run_out") {
        bowl.wickets += 1;
      }
      const dismissedName = ball.dismissedBatter || ball.batter;
      const dBat = ensureBatter(dismissedName);
      dBat.out = true;
      dBat.dismissal = ball.wicketType
        ? `${ball.wicketType.replace(/_/g, " ")} b ${ball.bowler}`
        : `b ${ball.bowler}`;
      fallOfWickets.push({
        wicket: wickets,
        score: runs,
        over: formatOvers(legalBalls),
        batter: dismissedName
      });

      while (
        nextBatterIdx < batting.batters.length &&
        batterMap.has(batting.batters[nextBatterIdx])
      ) {
        nextBatterIdx += 1;
      }
      if (nextBatterIdx < batting.batters.length && wickets < 10) {
        const incoming = batting.batters[nextBatterIdx++];
        ensureBatter(incoming);
        if (dismissedName === striker) {
          striker = incoming;
        } else {
          nonStriker = incoming;
        }
      }
    }

    // Rotate strike on odd runs (off bat, bye, leg_bye, or runs off wide/no-ball beyond penalty)
    const runsForSwap =
      ball.extraType === "wide" || ball.extraType === "no_ball"
        ? ball.runsOffBat
        : ball.totalRuns;
    if (runsForSwap % 2 === 1) {
      [striker, nonStriker] = [nonStriker, striker];
    }

    // Swap ends at end of over
    if (ball.isLegal && legalBalls % 6 === 0) {
      [striker, nonStriker] = [nonStriker, striker];
      const nextOverIdx = Math.floor(legalBalls / 6);
      currentBowler = bowling.bowlers[nextOverIdx % bowling.bowlers.length];
    }
  }

  for (const b of batterMap.values()) {
    b.onStrike = !b.out && b.name === striker;
  }

  const maxLegalBalls = oversPerInnings * 6;
  const completed = wickets >= 10 || legalBalls >= maxLegalBalls;

  const oversBreakdown = Array.from(overMap.values()).sort((a, b) => a.over - b.over);

  return {
    innings,
    battingTeam: batting.name,
    bowlingTeam: bowling.name,
    runs,
    wickets,
    legalBalls,
    overs: formatOvers(legalBalls),
    runRate: calcRunRate(runs, legalBalls),
    extras,
    batters: Array.from(batterMap.values()),
    bowlers: Array.from(bowlerMap.values()),
    fallOfWickets,
    oversBreakdown,
    currentStriker: striker,
    currentNonStriker: nonStriker,
    currentBowler,
    completed
  };
}

export function buildMatchScorecard(
  match: MatchRecord,
  loopBalls: BallRecord[],
  inningsSummaries?: InningsSummary[]
): MatchScorecard {
  const innings1 = computeInningsScorecard(1, loopBalls, match.oversPerInnings);
  const hasInnings2Balls = loopBalls.some((b) => b.innings === 2);
  const showInnings2 = match.currentInnings === 2 || hasInnings2Balls;
  const innings2 = showInnings2
    ? computeInningsScorecard(2, loopBalls, match.oversPerInnings)
    : null;

  const activeInnings = innings2 && match.currentInnings === 2 ? innings2 : innings1;

  const target = innings1.completed ? innings1.runs + 1 : null;
  let runsNeeded: number | null = null;
  let ballsRemaining: number | null = null;
  let requiredRunRate: number | null = null;
  let resultText: string | null = null;

  const maxLegalBalls = match.oversPerInnings * 6;

  if (innings2 && target !== null) {
    runsNeeded = Math.max(0, target - innings2.runs);
    ballsRemaining = Math.max(0, maxLegalBalls - innings2.legalBalls);
    if (innings2.runs >= target) {
      resultText = `${innings2.battingTeam} won by ${10 - innings2.wickets} wickets`;
    } else if (innings2.completed) {
      if (innings2.runs === innings1.runs) {
        resultText = "Match tied!";
      } else {
        resultText = `${innings1.battingTeam} won by ${innings1.runs - innings2.runs} runs`;
      }
    } else if (ballsRemaining > 0) {
      requiredRunRate = Number(((runsNeeded * 6) / ballsRemaining).toFixed(2));
    }
  }

  const completedOvers = Math.floor(activeInnings.legalBalls / 6);
  const currentOverNumber = Math.min(match.oversPerInnings, completedOvers + 1);
  const currentOverRecord = activeInnings.oversBreakdown.find((o) => o.over === currentOverNumber);
  const currentOverStarted = Boolean(currentOverRecord && currentOverRecord.balls.length > 0);

  let nextPredictableOver: { innings: number; over: number } | null = null;
  if (match.status === "live" && !activeInnings.completed && !resultText) {
    // Next unstarted over in active innings
    const candidateOver = currentOverStarted ? currentOverNumber + 1 : currentOverNumber;
    if (candidateOver <= match.oversPerInnings) {
      nextPredictableOver = { innings: activeInnings.innings, over: candidateOver };
    }
  } else if (match.status === "innings_break") {
    nextPredictableOver = { innings: 2, over: 1 };
  }

  const lastOverShown =
    currentOverRecord ||
    (activeInnings.oversBreakdown.length > 0
      ? activeInnings.oversBreakdown[activeInnings.oversBreakdown.length - 1]
      : null);

  return {
    matchId: match.id,
    loopNumber: match.loopNumber,
    status: match.status,
    currentInnings: activeInnings.innings,
    oversPerInnings: match.oversPerInnings,
    target,
    runsNeeded,
    ballsRemaining,
    requiredRunRate,
    resultText,
    runs: activeInnings.runs,
    wickets: activeInnings.wickets,
    legalBalls: activeInnings.legalBalls,
    overs: activeInnings.overs,
    runRate: activeInnings.runRate,
    currentOver: currentOverNumber,
    currentOverStarted,
    currentOverBalls: lastOverShown ? lastOverShown.balls : [],
    nextPredictableOver,
    innings1,
    innings2,
    activeInnings,
    inningsSummaries: inningsSummaries ?? match.inningsSummaries,
    lastSeq: match.lastSeq
  };
}

export interface MatchFactsSnapshot {
  matchId: string;
  title: string;
  status: string;
  oversPerInnings: number;
  currentInnings: number;
  innings1: {
    team: string;
    score: number;
    wickets: number;
    overs: string;
    runRate: number;
    extras: InningsScorecard["extras"];
    batters: BatterStats[];
    bowlers: BowlerStats[];
    oversSummary: Array<{ over: number; runs: number; wickets: number; bowler: string }>;
    fallOfWickets: InningsScorecard["fallOfWickets"];
  };
  innings2: {
    team: string;
    score: number;
    wickets: number;
    overs: string;
    runRate: number;
    extras: InningsScorecard["extras"];
    batters: BatterStats[];
    bowlers: BowlerStats[];
    oversSummary: Array<{ over: number; runs: number; wickets: number; bowler: string }>;
    fallOfWickets: InningsScorecard["fallOfWickets"];
  } | null;
  target: number | null;
  runsNeeded: number | null;
  ballsRemaining: number | null;
  resultText: string | null;
  topScorer: { name: string; team: string; runs: number; balls: number; fours: number; sixes: number; strikeRate: number } | null;
  topWicketTaker: { name: string; team: string; wickets: number; runs: number; overs: string; economy: number } | null;
  totalFours: number;
  totalSixes: number;
  totalWickets: number;
  totalBallsRecorded: number;
  recentBalls: Array<{
    seq: number;
    innings: number;
    over: string;
    batter: string;
    bowler: string;
    runs: number;
    label: string;
    isWicket: boolean;
  }>;
}

export function buildFactsSnapshot(
  match: MatchRecord,
  scorecard: MatchScorecard,
  loopBalls: BallRecord[]
): MatchFactsSnapshot {
  const allBatters = [
    ...scorecard.innings1.batters,
    ...(scorecard.innings2 ? scorecard.innings2.batters : [])
  ];
  const allBowlers = [
    ...scorecard.innings1.bowlers,
    ...(scorecard.innings2 ? scorecard.innings2.bowlers : [])
  ];

  const topBatter = [...allBatters].sort((a, b) => b.runs - a.runs || a.balls - b.balls)[0] || null;
  const topBowler =
    [...allBowlers]
      .filter((b) => b.legalBalls > 0)
      .sort((a, b) => b.wickets - a.wickets || a.runs - b.runs)[0] || null;

  const formatInnings = (inn: InningsScorecard) => ({
    team: inn.battingTeam,
    score: inn.runs,
    wickets: inn.wickets,
    overs: inn.overs,
    runRate: inn.runRate,
    extras: inn.extras,
    batters: inn.batters,
    bowlers: inn.bowlers,
    oversSummary: inn.oversBreakdown.map((o) => ({
      over: o.over,
      runs: o.runs,
      wickets: o.wickets,
      bowler: o.bowler
    })),
    fallOfWickets: inn.fallOfWickets
  });

  const recentBalls = [...loopBalls]
    .sort((a, b) => a.seq - b.seq)
    .slice(-10)
    .map((b) => ({
      seq: b.seq,
      innings: b.innings,
      over: b.oversDisplay,
      batter: b.batter,
      bowler: b.bowler,
      runs: b.totalRuns,
      label: formatBallLabel(b),
      isWicket: b.isWicket
    }));

  return {
    matchId: match.id,
    title: match.title,
    status: scorecard.status,
    oversPerInnings: match.oversPerInnings,
    currentInnings: scorecard.currentInnings,
    innings1: formatInnings(scorecard.innings1),
    innings2: scorecard.innings2 ? formatInnings(scorecard.innings2) : null,
    target: scorecard.target,
    runsNeeded: scorecard.runsNeeded,
    ballsRemaining: scorecard.ballsRemaining,
    resultText: scorecard.resultText,
    topScorer: topBatter
      ? {
          name: topBatter.name,
          team: topBatter.team,
          runs: topBatter.runs,
          balls: topBatter.balls,
          fours: topBatter.fours,
          sixes: topBatter.sixes,
          strikeRate: topBatter.strikeRate
        }
      : null,
    topWicketTaker: topBowler
      ? {
          name: topBowler.name,
          team: topBowler.team,
          wickets: topBowler.wickets,
          runs: topBowler.runs,
          overs: topBowler.overs,
          economy: topBowler.economy
        }
      : null,
    totalFours: allBatters.reduce((sum, b) => sum + b.fours, 0),
    totalSixes: allBatters.reduce((sum, b) => sum + b.sixes, 0),
    totalWickets: scorecard.innings1.wickets + (scorecard.innings2?.wickets || 0),
    totalBallsRecorded: loopBalls.length,
    recentBalls
  };
}
