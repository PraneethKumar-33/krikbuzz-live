import type { BallRecord } from "../types.js";
import { generateLlmText } from "./llmClient.js";

function deterministicBallCommentary(ball: BallRecord): string {
  const overTag = `${ball.oversDisplay}`;
  if (ball.isWicket) {
    const how = (ball.wicketType || "out").replace(/_/g, " ");
    return `${overTag} WICKET! ${ball.bowler} strikes — ${ball.dismissedBatter || ball.batter} is ${how}. ${ball.battingTeam} ${ball.scoreAfter}/${ball.wicketsAfter}.`;
  }
  if (ball.extraType === "wide") {
    return `${overTag} Wide from ${ball.bowler}, straying down the line. ${ball.extraRuns} extra added, score moves to ${ball.scoreAfter}/${ball.wicketsAfter}.`;
  }
  if (ball.extraType === "no_ball") {
    return `${overTag} No ball called on ${ball.bowler}! ${ball.runsOffBat > 0 ? `${ball.batter} adds ${ball.runsOffBat} off the bat.` : "Free hit vibes!"} Total ${ball.scoreAfter}/${ball.wicketsAfter}.`;
  }
  if (ball.extraType === "bye") {
    return `${overTag} Sharp running for ${ball.totalRuns} bye${ball.totalRuns === 1 ? "" : "s"} past the keeper off ${ball.bowler}.`;
  }
  if (ball.extraType === "leg_bye") {
    return `${overTag} Clips the pads and ${ball.batter} sneaks ${ball.totalRuns} leg bye${ball.totalRuns === 1 ? "" : "s"}.`;
  }
  if (ball.runsOffBat === 6) {
    return `${overTag} MASSIVE SIX! ${ball.batter} launches ${ball.bowler} over the ropes! ${ball.scoreAfter}/${ball.wicketsAfter}.`;
  }
  if (ball.runsOffBat === 4) {
    return `${overTag} FOUR! ${ball.batter} threads the gap off ${ball.bowler} to race to the boundary.`;
  }
  if (ball.runsOffBat === 0) {
    return `${overTag} Dot ball. ${ball.bowler} hits a tight line, ${ball.batter} defends solidly.`;
  }
  if (ball.runsOffBat === 1) {
    return `${overTag} ${ball.batter} works ${ball.bowler} into the gap for a quick single.`;
  }
  if (ball.runsOffBat === 2) {
    return `${overTag} Good placement by ${ball.batter} off ${ball.bowler}, comfortably back for two.`;
  }
  return `${overTag} ${ball.batter} pushes ${ball.bowler} deep and runs ${ball.runsOffBat}. Score now ${ball.scoreAfter}/${ball.wicketsAfter}.`;
}

/**
 * Generates exactly one punchy line of commentary grounded strictly in this single ball's data.
 * Never blocks the live WebSocket ball broadcast.
 */
export async function generateBallCommentary(
  ball: BallRecord
): Promise<{ commentary: string; source: "ai" | "fallback" }> {
  const payload = {
    over: ball.oversDisplay,
    battingTeam: ball.battingTeam,
    bowlingTeam: ball.bowlingTeam,
    batter: ball.batter,
    bowler: ball.bowler,
    runsOffBat: ball.runsOffBat,
    extraType: ball.extraType,
    extraRuns: ball.extraRuns,
    totalRuns: ball.totalRuns,
    isWicket: ball.isWicket,
    wicketType: ball.wicketType,
    dismissedBatter: ball.dismissedBatter,
    scoreAfter: `${ball.scoreAfter}/${ball.wicketsAfter}`,
    runRate: ball.runRate
  };

  const result = await generateLlmText({
    systemInstruction:
      "You are a crisp T20 cricket commentator. Write EXACTLY ONE energetic sentence (max 22 words) describing ONLY the delivery data provided in JSON. Never invent player history, stadium weather, shot speeds, fielder names, or numbers not present in the JSON. No quotes, no markdown.",
    input: JSON.stringify(payload),
    maxOutputTokens: 70,
    timeoutMs: 3200
  });

  if (result?.text) {
    const clean = result.text.replace(/^["']|["']$/g, "").replace(/\s+/g, " ").trim();
    if (clean.length >= 10 && clean.length <= 240) {
      return { commentary: clean, source: "ai" };
    }
  }

  return {
    commentary: deterministicBallCommentary(ball),
    source: "fallback"
  };
}
