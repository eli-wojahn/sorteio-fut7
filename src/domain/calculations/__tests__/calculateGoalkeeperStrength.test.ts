import { describe, expect, it } from "vitest";
import { calculateGoalkeeperStrength } from "../calculateGoalkeeperStrength";

describe("calculateGoalkeeperStrength", () => {
  it("calculates mean goalkeeper strength", () => {
    const result = calculateGoalkeeperStrength({
      reflexes: 80,
      goalExit: 70,
      distribution: 60,
      footPlay: 50,
    });

    expect(result).toBe(65);
  });
});
