import type { MatchFactsSnapshot } from "../engine/scorecardEngine.js";
import { generateLlmText } from "./llmClient.js";

export interface AskMatchResponse {
  answer: string;
  grounded: boolean;
  refused: boolean;
  source: "ai" | "deterministic" | "refusal";
  citations: string[];
}

const OUT_OF_SCOPE_PATTERNS: RegExp[] = [
  /\b(weather.*tomorrow|rain\s+tomorrow|forecast\s+tomorrow|next\s+week.*weather)\b/i,
  /\b(salary|net\s+worth|income|contract\s+value|wife|girlfriend|married|age\s+of|birthday|hometown)\b/i,
  /\b(next\s+match|tomorrow'?s\s+match|world\s+cup\s+\d{4}|who\s+will\s+win\s+the\s+tournament|ipl\s+20\d{2}|career\s+stats|all[- ]time)\b/i,
  /\b(president|prime\s+minister|stock\s+price|bitcoin|recipe|capital\s+of|homework|write\s+a\s+poem)\b/i
];

/**
 * Recursively collects every numeric token present in our verified MatchFactsSnapshot.
 */
export function collectAllowedNumbers(value: unknown, out = new Set<string>()): Set<string> {
  if (typeof value === "number" && Number.isFinite(value)) {
    out.add(String(value));
    out.add(value.toFixed(0));
    out.add(value.toFixed(1));
    out.add(value.toFixed(2));
  } else if (typeof value === "string") {
    const matches = value.match(/\d+(?:\.\d+)?/g);
    if (matches) {
      for (const m of matches) {
        out.add(m);
        const n = Number(m);
        if (Number.isFinite(n)) out.add(String(n));
      }
    }
  } else if (Array.isArray(value)) {
    for (const item of value) collectAllowedNumbers(item, out);
  } else if (value && typeof value === "object") {
    for (const v of Object.values(value)) collectAllowedNumbers(v, out);
  }
  return out;
}

/**
 * Verifies that every standalone numeric stat in an LLM answer exists in the stored facts snapshot.
 * Prevents hallucinated numbers from ever reaching the user.
 */
export function verifyNumericGrounding(
  answer: string,
  snapshot: MatchFactsSnapshot
): { grounded: boolean; ungroundedNumbers: string[] } {
  const allowed = collectAllowedNumbers(snapshot);
  // Common harmless grammatical numbers (innings 1/2, "top 3")
  allowed.add("1");
  allowed.add("2");
  allowed.add("6"); // balls per over
  allowed.add("10"); // wickets per innings
  allowed.add("0");

  const found = answer.match(/\d+(?:\.\d+)?/g) || [];
  const ungrounded: string[] = [];

  for (const raw of found) {
    const num = Number(raw);
    if (!Number.isFinite(num)) continue;
    const forms = [raw, String(num), num.toFixed(0), num.toFixed(1), num.toFixed(2)];
    if (!forms.some((f) => allowed.has(f))) {
      ungrounded.push(raw);
    }
  }

  return { grounded: ungrounded.length === 0, ungroundedNumbers: ungrounded };
}

/**
 * Deterministic answer engine covering common live cricket questions with 100% accuracy.
 * Used both as a fallback when LLM is unavailable and when an LLM reply fails numeric verification.
 */
export function answerDeterministically(
  question: string,
  snapshot: MatchFactsSnapshot
): AskMatchResponse {
  const q = question.toLowerCase().trim();

  if (OUT_OF_SCOPE_PATTERNS.some((p) => p.test(q))) {
    return {
      answer:
        "I can only answer questions about this live match using the stored ball-by-ball data. I don't have data for that question.",
      grounded: true,
      refused: true,
      source: "refusal",
      citations: []
    };
  }

  if (snapshot.totalBallsRecorded === 0) {
    return {
      answer: "No deliveries have been recorded in the current match loop yet. Ask again after the first ball!",
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: ["match:0_balls"]
    };
  }

  const active = snapshot.currentInnings === 2 && snapshot.innings2 ? snapshot.innings2 : snapshot.innings1;

  // Toss
  if (/\b(toss|won\s+the\s+toss|bat\s+first|bowl\s+first)\b/i.test(q) && snapshot.toss) {
    return {
      answer: snapshot.toss,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: ["match:toss"]
    };
  }

  // Current match weather & pitch
  if (/\b(weather|temperature|humidity|wind|dew|pitch)\b/i.test(q) && snapshot.weather) {
    const w = snapshot.weather;
    return {
      answer: `Current stadium conditions at ${snapshot.venue || "the venue"}: ${w.condition}, ${w.tempC}°C, humidity ${w.humidityPct}%, wind ${w.windKph} km/h, dew factor ${w.dewFactor}. Pitch: ${w.pitchReport}`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: ["match:weather", `temp:${w.tempC}`]
    };
  }

  // Venue / capacity / attendance
  if (/\b(venue|stadium|capacity|attendance|crowd|audience|seats?|filled)\b/i.test(q) && snapshot.capacity) {
    return {
      answer: `The match is at ${snapshot.venue} (capacity ${snapshot.capacity.toLocaleString("en-IN")}). Current audience attendance is ${snapshot.attendance?.toLocaleString("en-IN") ?? "unavailable"} (${snapshot.fillPercent ?? 0}% filled).`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: ["match:venue", `capacity:${snapshot.capacity}`]
    };
  }

  // Win probability
  if (/\b(win\s+prob|probability|chance\s+to\s+win|who\s+is\s+favou?red|who\s+will\s+win)\b/i.test(q)) {
    const wp = snapshot.winProbability;
    return {
      answer: `Current win probability: ${wp.teamA} ${wp.teamAPct}% vs ${wp.teamB} ${wp.teamBPct}%. ${wp.note}.`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: ["match:winProbability", `${wp.teamAShort}:${wp.teamAPct}`, `${wp.teamBShort}:${wp.teamBPct}`]
    };
  }

  // Captains / Playing XI
  if (/\b(captain|captains|playing\s*xi|lineup|squad|team\s+declaration)\b/i.test(q) && (snapshot.teamACaptain || snapshot.teamBCaptain)) {
    const [nameA, nameB] = snapshot.title.split(" vs ");
    return {
      answer: `Captains: ${snapshot.teamACaptain || "TBD"} (${nameA || "Team A"}) and ${snapshot.teamBCaptain || "TBD"} (${nameB || "Team B"}). Full Playing XIs are declared in the Match Info & Playing XI panel.`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: ["match:playingXI"]
    };
  }

  // Top scorer
  if (/\b(top\s*scorer|highest\s*scorer|most\s*runs|leading\s*run|best\s*batter|who\s*scored\s*the\s*most)\b/i.test(q)) {
    const ts = snapshot.topScorer;
    if (!ts) {
      return {
        answer: "No batting data is recorded yet in this match.",
        grounded: true,
        refused: false,
        source: "deterministic",
        citations: []
      };
    }
    const fLabel = ts.fours === 1 ? "four" : "fours";
    const sLabel = ts.sixes === 1 ? "six" : "sixes";
    return {
      answer: `${ts.name} (${ts.team}) is the top scorer with ${ts.runs} run${ts.runs === 1 ? "" : "s"} off ${ts.balls} ball${ts.balls === 1 ? "" : "s"} (${ts.fours} ${fLabel}, ${ts.sixes} ${sLabel}, SR ${ts.strikeRate}).`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: [`topScorer:${ts.name}`, `runs:${ts.runs}`, `balls:${ts.balls}`]
    };
  }

  // Top wicket taker
  if (/\b(top\s*wicket|most\s*wickets|leading\s*wicket|best\s*bowler|purple\s*cap|who\s*took\s*the\s*most)\b/i.test(q)) {
    const tw = snapshot.topWicketTaker;
    if (!tw || tw.wickets === 0) {
      return {
        answer: "No wickets have fallen yet in the stored match data.",
        grounded: true,
        refused: false,
        source: "deterministic",
        citations: ["totalWickets:0"]
      };
    }
    return {
      answer: `${tw.name} (${tw.team}) leads the wicket chart with ${tw.wickets} wicket${tw.wickets === 1 ? "" : "s"} for ${tw.runs} runs in ${tw.overs} overs (economy ${tw.economy}).`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: [`topWicketTaker:${tw.name}`, `wickets:${tw.wickets}`]
    };
  }

  // Best economy
  if (/\b(economy|most\s*economical|cheapest\s*bowler)\b/i.test(q)) {
    const allBowlers = [...snapshot.innings1.bowlers, ...(snapshot.innings2?.bowlers || [])].filter(
      (b) => b.legalBalls > 0
    );
    const best = allBowlers.sort((a, b) => a.economy - b.economy || b.legalBalls - a.legalBalls)[0];
    if (!best) {
      return {
        answer: "No legal deliveries have been bowled yet to compute economy rates.",
        grounded: true,
        refused: false,
        source: "deterministic",
        citations: []
      };
    }
    return {
      answer: `${best.name} (${best.team}) has the best economy rate at ${best.economy} (${best.runs} runs conceded in ${best.overs} overs, ${best.wickets} wickets).`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: [`bowler:${best.name}`, `economy:${best.economy}`]
    };
  }

  // Boundaries / sixes / fours
  if (/\b(six|sixes|6s|boundary|boundaries|four|fours|4s)\b/i.test(q)) {
    return {
      answer: `So far in this match, there have been ${snapshot.totalFours} fours and ${snapshot.totalSixes} sixes across ${snapshot.totalBallsRecorded} recorded deliveries.`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: [`totalFours:${snapshot.totalFours}`, `totalSixes:${snapshot.totalSixes}`]
    };
  }

  // Target / chase
  if (/\b(target|need|chase|required|win\s+by|result|who\s+won)\b/i.test(q)) {
    if (snapshot.resultText) {
      return {
        answer: `${snapshot.resultText}. ${snapshot.innings1.team}: ${snapshot.innings1.score}/${snapshot.innings1.wickets} (${snapshot.innings1.overs}). ${snapshot.innings2 ? `${snapshot.innings2.team}: ${snapshot.innings2.score}/${snapshot.innings2.wickets} (${snapshot.innings2.overs}).` : ""}`.trim(),
        grounded: true,
        refused: false,
        source: "deterministic",
        citations: ["result"]
      };
    }
    if (snapshot.target !== null && snapshot.runsNeeded !== null && snapshot.ballsRemaining !== null) {
      return {
        answer: `The target is ${snapshot.target}. ${snapshot.innings2?.team || "The chasing team"} needs ${snapshot.runsNeeded} runs from ${snapshot.ballsRemaining} legal balls.`,
        grounded: true,
        refused: false,
        source: "deterministic",
        citations: [`target:${snapshot.target}`, `runsNeeded:${snapshot.runsNeeded}`]
      };
    }
    return {
      answer: `The first innings is still underway (${snapshot.innings1.team} ${snapshot.innings1.score}/${snapshot.innings1.wickets} in ${snapshot.innings1.overs} overs), so no target is set yet.`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: [`innings1:${snapshot.innings1.score}/${snapshot.innings1.wickets}`]
    };
  }

  // Last over summary
  if (/\b(last\s*over|previous\s*over|recent\s*over|over\s*summary)\b/i.test(q)) {
    const lastOver = active.oversSummary[active.oversSummary.length - 1];
    if (!lastOver) {
      return {
        answer: "No over data is available yet.",
        grounded: true,
        refused: false,
        source: "deterministic",
        citations: []
      };
    }
    return {
      answer: `Over ${lastOver.over} (bowled by ${lastOver.bowler}) went for ${lastOver.runs} runs and ${lastOver.wickets} wicket${lastOver.wickets === 1 ? "" : "s"}.`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: [`over:${lastOver.over}`, `runs:${lastOver.runs}`]
    };
  }

  // Extras
  if (/\b(extra|extras|wide|wides|no\s*ball|bye|leg\s*bye)\b/i.test(q)) {
    const ex = active.extras;
    return {
      answer: `In innings ${snapshot.currentInnings} (${active.team}), there are ${ex.total} extras: ${ex.wides} wides, ${ex.noBalls} no-balls, ${ex.byes} byes, and ${ex.legByes} leg-byes.`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: [`extras:${ex.total}`]
    };
  }

  // Current score / run rate / status
  if (/\b(score|wickets?|overs?|run\s*rate|rr|how\s*is|status|summary|what\s*happened)\b/i.test(q)) {
    const ts = snapshot.topScorer;
    return {
      answer: `${active.team} is at ${active.score}/${active.wickets} in ${active.overs} overs (run rate ${active.runRate}).${ts ? ` Top scorer so far: ${ts.name} with ${ts.runs} off ${ts.balls} balls.` : ""}`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: [`score:${active.score}/${active.wickets}`, `overs:${active.overs}`]
    };
  }

  // Player lookup by name
  const allBatters = [...snapshot.innings1.batters, ...(snapshot.innings2?.batters || [])];
  const matchedBatter = allBatters.find(
    (b) => q.includes(b.name.toLowerCase()) || b.name.toLowerCase().split(" ").some((part) => part.length > 3 && q.includes(part))
  );
  if (matchedBatter) {
    const fLabel = matchedBatter.fours === 1 ? "four" : "fours";
    const sLabel = matchedBatter.sixes === 1 ? "six" : "sixes";
    return {
      answer: `${matchedBatter.name} (${matchedBatter.team}) has scored ${matchedBatter.runs} run${matchedBatter.runs === 1 ? "" : "s"} off ${matchedBatter.balls} ball${matchedBatter.balls === 1 ? "" : "s"} (${matchedBatter.fours} ${fLabel}, ${matchedBatter.sixes} ${sLabel}, SR ${matchedBatter.strikeRate}) — ${matchedBatter.dismissal}.`,
      grounded: true,
      refused: false,
      source: "deterministic",
      citations: [`batter:${matchedBatter.name}`, `runs:${matchedBatter.runs}`]
    };
  }

  // Otherwise explicitly refuse instead of guessing or inventing stats
  return {
    answer:
      "I can only answer questions strictly supported by the stored match data (scores, batters, bowlers, overs, extras, boundaries, wickets, and target). I couldn't find verified data to answer that question.",
    grounded: true,
    refused: true,
    source: "refusal",
    citations: []
  };
}

/**
 * Grounded "Ask the match" pipeline (M6b):
 * 1. Reject clear out-of-scope questions immediately.
 * 2. Pass ONLY the exact DB-computed MatchFactsSnapshot JSON to Gemini/LLM.
 * 3. Verify every numeric token in the LLM output exists in the snapshot.
 * 4. If ungrounded or if LLM fails/times out, fall back to deterministic DB-computed answer/refusal.
 */
export async function askTheMatch(
  question: string,
  snapshot: MatchFactsSnapshot
): Promise<AskMatchResponse> {
  const trimmed = question.trim();
  if (!trimmed) {
    return {
      answer: "Please ask a question about the current match.",
      grounded: true,
      refused: true,
      source: "refusal",
      citations: []
    };
  }

  if (OUT_OF_SCOPE_PATTERNS.some((p) => p.test(trimmed))) {
    return {
      answer:
        "I can't answer that because it isn't in the stored match data. Ask me about scores, top scorers, bowlers, overs, wickets, extras, or boundaries in this match.",
      grounded: true,
      refused: true,
      source: "refusal",
      citations: []
    };
  }

  const llmResult = await generateLlmText({
    systemInstruction:
      'You are Krikbuzz Live\'s strictly grounded match analyst. Answer ONLY using facts and numbers explicitly present in the provided MATCH_DATA JSON. Rules: (1) NEVER invent, estimate, extrapolate, or add any number, player, award, weather, salary, or historical stat not inside MATCH_DATA. (2) If MATCH_DATA cannot answer the question, reply with {"answer": "I cannot answer that from the stored match data.", "refused": true}. (3) Keep answers concise (1-3 sentences). Return valid JSON matching the schema.',
    input: `MATCH_DATA:\n${JSON.stringify(snapshot)}\n\nQUESTION: ${trimmed}`,
    maxOutputTokens: 200,
    timeoutMs: 5500,
    jsonSchema: {
      type: "object",
      properties: {
        answer: { type: "string" },
        refused: { type: "boolean" }
      },
      required: ["answer", "refused"]
    }
  });

  if (llmResult?.text) {
    try {
      const parsed = JSON.parse(llmResult.text) as { answer?: unknown; refused?: unknown };
      const answer = String(parsed.answer || "").trim();
      const refused = Boolean(parsed.refused);
      if (answer) {
        const verification = verifyNumericGrounding(answer, snapshot);
        if (verification.grounded) {
          return {
            answer,
            grounded: true,
            refused,
            source: refused ? "refusal" : "ai",
            citations: [`match:${snapshot.matchId}`, `balls:${snapshot.totalBallsRecorded}`]
          };
        }
        console.warn(
          "[ask] Blocked ungrounded LLM numbers:",
          verification.ungroundedNumbers.join(", ")
        );
      }
    } catch {
      // Fall back to deterministic answer below
    }
  }

  return answerDeterministically(trimmed, snapshot);
}
