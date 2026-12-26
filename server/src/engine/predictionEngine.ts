import type { BallRecord, PredictionBucket } from "../types.js";
import { classifyBucket } from "./scorecardEngine.js";

export const VALID_BUCKETS: readonly PredictionBucket[] = ["0-5", "6-10", "11+"] as const;

const BUCKET_INDEX: Record<PredictionBucket, number> = {
  "0-5": 0,
  "6-10": 1,
  "11+": 2
};

export function isValidBucket(value: unknown): value is PredictionBucket {
  return value === "0-5" || value === "6-10" || value === "11+";
}

/**
 * Exact bucket match = 10 points
 * Adjacent bucket match (0-5 <-> 6-10, 6-10 <-> 11+) = 3 points
 * Opposite buckets (0-5 vs 11+) = 0 points
 */
export function scorePredictionBucket(
  predicted: PredictionBucket,
  actualRuns: number
): { actualBucket: PredictionBucket; points: number } {
  const actualBucket = classifyBucket(actualRuns);
  const diff = Math.abs(BUCKET_INDEX[predicted] - BUCKET_INDEX[actualBucket]);
  if (diff === 0) return { actualBucket, points: 10 };
  if (diff === 1) return { actualBucket, points: 3 };
  return { actualBucket, points: 0 };
}

/**
 * Checks whether a target (innings, over) has already started or passed.
 */
export function isOverLocked(
  loopBalls: BallRecord[],
  currentInnings: number,
  targetInnings: number,
  targetOver: number
): { locked: boolean; reason?: string } {
  if (targetInnings < currentInnings) {
    return { locked: true, reason: `Innings ${targetInnings} has already ended.` };
  }
  const hasBallInTargetOver = loopBalls.some(
    (b) => b.innings === targetInnings && b.over === targetOver
  );
  if (hasBallInTargetOver) {
    return { locked: true, reason: `Over ${targetOver} of innings ${targetInnings} has already started.` };
  }
  const hasLaterOverBall = loopBalls.some(
    (b) => b.innings === targetInnings && b.over > targetOver
  );
  if (hasLaterOverBall) {
    return { locked: true, reason: `Over ${targetOver} of innings ${targetInnings} has already finished.` };
  }
  return { locked: false };
}

export function getOverRuns(loopBalls: BallRecord[], innings: number, over: number): number {
  return loopBalls
    .filter((b) => b.innings === innings && b.over === over)
    .reduce((sum, b) => sum + b.totalRuns, 0);
}
