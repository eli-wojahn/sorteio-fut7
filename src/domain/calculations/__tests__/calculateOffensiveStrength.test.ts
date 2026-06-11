import { describe, expect, it } from "vitest";
import { calculateOffensiveStrength } from "../calculateOffensiveStrength";

describe("calculateOffensiveStrength", () => {
  it("calculates mean offensive strength with 2 decimals", () => {
    const result = calculateOffensiveStrength({
      pass: 80,
      ballControl: 75,
      shot: 70,
      finishing: 85,
      dribbling: 90,
    });

    expect(result).toBe(80);
  });

  it("throws when any score is out of range", () => {
    expect(() =>
      calculateOffensiveStrength({
        pass: 101,
        ballControl: 75,
        shot: 70,
        finishing: 85,
        dribbling: 90,
      }),
    ).toThrowError(/between 0 and 100/i);
  });
});
