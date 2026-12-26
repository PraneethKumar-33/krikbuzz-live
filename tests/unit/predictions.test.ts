import { describe, expect, it } from "vitest";
import {
  isOverLocked,
  isValidBucket,
  scorePredictionBucket
} from "../../server/src/engine/predictionEngine.js";
import type { BallRecord } from "../../server/src/types.js";

describe("predictionEngine", () => {
  it("validates allowed buckets strictly", () => {
    expect(isValidBucket("0-5")).toBe(true);
    expect(isValidBucket("6-10")).toBe(true);
    expect(isValidBucket("11+")).toBe(true);
    expect(isValidBucket("5-10")).toBe(false);
    expect(isValidBucket("12+")).toBe(false);
    expect(isValidBucket(null)).toBe(false);
  });

  it("awards 10 for exact bucket, 3 for adjacent, and 0 for opposite", () => {
    expect(scorePredictionBucket("0-5", 3)).toEqual({ actualBucket: "0-5", points: 10 });
    expect(scorePredictionBucket("0-5", 7)).toEqual({ actualBucket: "6-10", points: 3 });
    expect(scorePredictionBucket("0-5", 12)).toEqual({ actualBucket: "11+", points: 0 });

    expect(scorePredictionBucket("6-10", 8)).toEqual({ actualBucket: "6-10", points: 10 });
    expect(scorePredictionBucket("6-10", 4)).toEqual({ actualBucket: "0-5", points: 3 });
    expect(scorePredictionBucket("6-10", 15)).toEqual({ actualBucket: "11+", points: 3 });

    expect(scorePredictionBucket("11+", 18)).toEqual({ actualBucket: "11+", points: 10 });
    expect(scorePredictionBucket("11+", 9)).toEqual({ actualBucket: "6-10", points: 3 });
    expect(scorePredictionBucket("11+", 2)).toEqual({ actualBucket: "0-5", points: 0 });
  });

  it("locks predictions once the target over begins", () => {
    const balls = [
      { innings: 1, over: 1 },
      { innings: 1, over: 2 }
    ] as BallRecord[];

    expect(isOverLocked(balls, 1, 1, 1).locked).toBe(true);
    expect(isOverLocked(balls, 1, 1, 2).locked).toBe(true);
    expect(isOverLocked(balls, 1, 1, 3).locked).toBe(false);
    expect(isOverLocked(balls, 2, 1, 5).locked).toBe(true);
  });
});
