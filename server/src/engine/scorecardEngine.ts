import type {
  AttendanceInfo,
  BallRecord,
  BatterStats,
  BowlerStats,
  ExtraType,
  InningsScorecard,
  InningsSummary,
  MatchRecord,
  MatchScorecard,
  OverBreakdown,
  PredictionBucket,
  WinProbability
} from "../types.js";
import { getSquadForInnings, getSquadsForInnings } from "./teams.js";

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

export function formatBallLabel(
  ball: Pick<BallRecord, "isWicket" | "extraType" | "totalRuns" | "runsOffBat" | "extraRuns">
): string {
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

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

/**
 * Deterministic live Win Probability model updating on every delivery.
 * - Innings 1: compares current pace vs T20I par rate and wickets in hand.
 * - Innings 2: logistic chase model weighing required rate, wickets left, and balls remaining.
 */
export function computeWinProbability(
  match: Pick<MatchRecord, "teamA" | "teamAShort" | "teamB" | "teamBShort" | "category" | "oversPerInnings" | "context">,
  innings1: InningsScorecard,
  innings2: InningsScorecard | null,
  resultText: string | null
): WinProbability {
  const battingFirstIsA = (match.context?.battingFirstKey ?? "teamA") === "teamA";
  const parRpo = match.category === "women" ? 8.2 : 9.6;
  const maxBalls = match.oversPerInnings * 6;

  let firstTeamPct = 50;
  let note = "Match evenly poised";

  if (innings2 && innings1.completed) {
    const target = innings1.runs + 1;
    const needed = target - innings2.runs;
    const ballsLeft = Math.max(0, maxBalls - innings2.legalBalls);
    const wicketsLeft = Math.max(0, 10 - innings2.wickets);

    if (innings2.runs >= target) {
      firstTeamPct = 0;
      note = `${innings2.battingTeam} won the chase`;
    } else if (innings2.completed) {
      if (innings2.runs === innings1.runs) {
        firstTeamPct = 50;
        note = "Scores level — match tied";
      } else {
        firstTeamPct = 100;
        note = `${innings1.battingTeam} defended the target`;
      }
    } else if (wicketsLeft <= 0) {
      firstTeamPct = 100;
      note = "All out";
    } else {
      const rrr = ballsLeft > 0 ? (needed * 6) / ballsLeft : 99;
      const rateDiff = parRpo - rrr; // positive = easy chase for chasing team
      const wicketBonus = (wicketsLeft - 6) * 0.28;
      const closeness = Math.max(0.6, 1 - (ballsLeft / maxBalls) * 0.35);
      const chaseLogit = (rateDiff * 0.32 + wicketBonus) * closeness;
      const chasingPct = clamp(Math.round(sigmoid(chaseLogit) * 100), 1, 99);
      firstTeamPct = 100 - chasingPct;
      note =
        chasingPct >= 60
          ? `${innings2.battingTeam} ahead of required rate`
          : chasingPct <= 40
            ? `${innings1.battingTeam} applying pressure`
            : "Tight chase — anyone's game";
    }
  } else {
    // Innings 1: compare projected score to par score + wickets in hand
    const progress = innings1.legalBalls / maxBalls;
    if (innings1.legalBalls === 0) {
      firstTeamPct = 50;
      note = "Opening ball — even contest";
    } else {
      const rpoDiff = innings1.runRate - parRpo;
      const wicketDelta = 10 - innings1.wickets - (10 - progress * 4.2);
      const logit = (rpoDiff * 0.22 + wicketDelta * 0.26) * (0.45 + progress * 0.75);
      firstTeamPct = clamp(Math.round(sigmoid(logit) * 100), 6, 94);
      note =
        firstTeamPct >= 60
          ? `${innings1.battingTeam} above par pace`
          : firstTeamPct <= 40
            ? `${innings1.bowlingTeam} on top with the ball`
            : "Evenly matched in the 1st innings";
    }
  }

  if (resultText === "Match tied!") {
    firstTeamPct = 50;
  }

  const teamAPct = battingFirstIsA ? firstTeamPct : 100 - firstTeamPct;
  const teamBPct = 100 - teamAPct;
  const favored = teamAPct >= teamBPct ? match.teamAShort : match.teamBShort;
  const favoredPct = Math.max(teamAPct, teamBPct);

  return {
    teamA: match.teamA,
    teamAShort: match.teamAShort,
    teamAPct,
    teamB: match.teamB,
    teamBShort: match.teamBShort,
    teamBPct,
    favored,
    favoredPct,
    note
  };
}

export function computeAttendance(
  match: Pick<MatchRecord, "context" | "oversPerInnings">,
  totalBalls: number
): AttendanceInfo | null {
  const ctx = match.context;
  if (!ctx) return null;
  const maxExpected = match.oversPerInnings * 12;
  const progress = clamp(totalBalls / Math.max(1, maxExpected), 0, 1);
  // Subtle realistic climb as fans fill seats after start
  const targetMax = Math.round(ctx.capacity * 0.985);
  const growth = Math.round((targetMax - ctx.baseAttendance) * 0.42 * progress);
  const attendance = Math.min(ctx.capacity, ctx.baseAttendance + growth);
  const fillPercent = Number(((attendance / ctx.capacity) * 100).toFixed(1));

  return {
    venue: ctx.venue,
    city: ctx.city,
    capacity: ctx.capacity,
    attendance,
    fillPercent
  };
}

export function computeInningsScorecard(
  innings: number,
  balls: BallRecord[],
  oversPerInnings: number,
  matchRef?: Pick<MatchRecord, "teamA" | "teamB" | "context">
): InningsScorecard {
  const { batting, bowling } = matchRef
    ? getSquadsForInnings(matchRef, innings)
    : getSquadForInnings(innings);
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

    const runsForSwap =
      ball.extraType === "wide" || ball.extraType === "no_ball"
        ? ball.runsOffBat
        : ball.totalRuns;
    if (runsForSwap % 2 === 1) {
      [striker, nonStriker] = [nonStriker, striker];
    }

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
  const innings1 = computeInningsScorecard(1, loopBalls, match.oversPerInnings, match);
  const hasInnings2Balls = loopBalls.some((b) => b.innings === 2);
  const showInnings2 = match.currentInnings === 2 || hasInnings2Balls;
  const innings2 = showInnings2
    ? computeInningsScorecard(2, loopBalls, match.oversPerInnings, match)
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
  if (
    (match.status === "live" || match.status === "toss" || match.status === "team_declaration") &&
    !activeInnings.completed &&
    !resultText
  ) {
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

  const winProbability = computeWinProbability(match, innings1, innings2, resultText);
  const attendance = computeAttendance(match, loopBalls.length);

  return {
    matchId: match.id,
    category: match.category,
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
    winProbability,
    attendance,
    toss: match.context?.toss ?? null,
    weather: match.context?.weather ?? null,
    teamAXI: match.context?.teamAXI ?? [],
    teamBXI: match.context?.teamBXI ?? [],
    lastSeq: match.lastSeq
  };
}

export interface MatchFactsSnapshot {
  matchId: string;
  title: string;
  category: string;
  status: string;
  oversPerInnings: number;
  currentInnings: number;
  toss: string | null;
  venue: string | null;
  capacity: number | null;
  attendance: number | null;
  fillPercent: number | null;
  weather: {
    condition: string;
    tempC: number;
    humidityPct: number;
    windKph: number;
    dewFactor: string;
    pitchReport: string;
  } | null;
  winProbability: WinProbability;
  teamACaptain: string | null;
  teamBCaptain: string | null;
  teamAXI: string[];
  teamBXI: string[];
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
  topScorer: {
    name: string;
    team: string;
    runs: number;
    balls: number;
    fours: number;
    sixes: number;
    strikeRate: number;
  } | null;
  topWicketTaker: {
    name: string;
    team: string;
    wickets: number;
    runs: number;
    overs: string;
    economy: number;
  } | null;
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

  const capA = match.context?.teamAXI.find((p) => p.isCaptain)?.name ?? null;
  const capB = match.context?.teamBXI.find((p) => p.isCaptain)?.name ?? null;

  return {
    matchId: match.id,
    title: match.title,
    category: match.category,
    status: scorecard.status,
    oversPerInnings: match.oversPerInnings,
    currentInnings: scorecard.currentInnings,
    toss: match.context?.toss.summary ?? null,
    venue: match.context ? `${match.context.venue}, ${match.context.city}` : match.venue,
    capacity: scorecard.attendance?.capacity ?? null,
    attendance: scorecard.attendance?.attendance ?? null,
    fillPercent: scorecard.attendance?.fillPercent ?? null,
    weather: match.context?.weather
      ? {
          condition: match.context.weather.condition,
          tempC: match.context.weather.tempC,
          humidityPct: match.context.weather.humidityPct,
          windKph: match.context.weather.windKph,
          dewFactor: match.context.weather.dewFactor,
          pitchReport: match.context.weather.pitchReport
        }
      : null,
    winProbability: scorecard.winProbability,
    teamACaptain: capA,
    teamBCaptain: capB,
    teamAXI: match.context?.teamAXI.map((p) => p.name) ?? [],
    teamBXI: match.context?.teamBXI.map((p) => p.name) ?? [],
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
