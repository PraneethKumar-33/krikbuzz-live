import type { InningsScorecard, InningsSummary } from "../types.js";
import { generateLlmText } from "./llmClient.js";

function deterministicHighlights(inn: InningsScorecard): string[] {
  const topBat = [...inn.batters].sort((a, b) => b.runs - a.runs || a.balls - b.balls)[0];
  const topBowl = [...inn.bowlers]
    .filter((b) => b.legalBalls > 0)
    .sort((a, b) => b.wickets - a.wickets || a.runs - b.runs)[0];
  const bigOver = [...inn.oversBreakdown].sort((a, b) => b.runs - a.runs)[0];

  const h1 = topBat
    ? `${topBat.name} topped the innings with ${topBat.runs} runs off ${topBat.balls} balls (${topBat.fours} fours, ${topBat.sixes} sixes).`
    : `${inn.battingTeam} finished at ${inn.runs}/${inn.wickets} in ${inn.overs} overs.`;

  const h2 = topBowl
    ? `${topBowl.name} led the attack with ${topBowl.wickets}/${topBowl.runs} in ${topBowl.overs} overs (econ ${topBowl.economy}).`
    : `${inn.bowlingTeam} conceded ${inn.extras.total} extras in the innings.`;

  const h3 = bigOver
    ? `Momentum peaked in over ${bigOver.over}, producing ${bigOver.runs} runs against ${bigOver.bowler}.`
    : `Final run rate stood at ${inn.runRate} across ${inn.overs} overs.`;

  return [h1, h2, h3];
}

/**
 * Generates an AI innings summary with exactly 3 grounded highlights when an innings concludes (G2).
 */
export async function generateInningsSummary(inn: InningsScorecard): Promise<InningsSummary> {
  const facts = {
    innings: inn.innings,
    battingTeam: inn.battingTeam,
    bowlingTeam: inn.bowlingTeam,
    score: `${inn.runs}/${inn.wickets}`,
    overs: inn.overs,
    runRate: inn.runRate,
    extras: inn.extras.total,
    batters: inn.batters.map((b) => ({
      name: b.name,
      runs: b.runs,
      balls: b.balls,
      fours: b.fours,
      sixes: b.sixes
    })),
    bowlers: inn.bowlers.map((b) => ({
      name: b.name,
      overs: b.overs,
      runs: b.runs,
      wickets: b.wickets,
      economy: b.economy
    })),
    oversSummary: inn.oversBreakdown.map((o) => ({
      over: o.over,
      runs: o.runs,
      wickets: o.wickets,
      bowler: o.bowler
    }))
  };

  const result = await generateLlmText({
    systemInstruction:
      'Summarize the completed cricket innings with EXACTLY 3 crisp highlights using ONLY the JSON data provided. Never invent any number or event not in the JSON. Return JSON: {"highlights": [string, string, string]}.',
    input: JSON.stringify(facts),
    maxOutputTokens: 180,
    timeoutMs: 5000,
    jsonSchema: {
      type: "object",
      properties: {
        highlights: {
          type: "array",
          items: { type: "string" },
          minItems: 3,
          maxItems: 3
        }
      },
      required: ["highlights"]
    }
  });

  if (result?.text) {
    try {
      const parsed = JSON.parse(result.text) as { highlights?: unknown };
      if (
        Array.isArray(parsed.highlights) &&
        parsed.highlights.length === 3 &&
        parsed.highlights.every((h) => typeof h === "string" && h.trim().length > 5)
      ) {
        return {
          innings: inn.innings,
          battingTeam: inn.battingTeam,
          score: inn.runs,
          wickets: inn.wickets,
          overs: inn.overs,
          runRate: inn.runRate,
          highlights: parsed.highlights.map((h) => h.trim()),
          source: "ai",
          createdAt: new Date().toISOString()
        };
      }
    } catch {
      // Fallback below
    }
  }

  return {
    innings: inn.innings,
    battingTeam: inn.battingTeam,
    score: inn.runs,
    wickets: inn.wickets,
    overs: inn.overs,
    runRate: inn.runRate,
    highlights: deterministicHighlights(inn),
    source: "fallback",
    createdAt: new Date().toISOString()
  };
}
