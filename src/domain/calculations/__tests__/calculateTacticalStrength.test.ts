import { describe, expect, it } from "vitest";
import { calculateTacticalStrength } from "../calculateTacticalStrength";

describe("calculateTacticalStrength", () => {
  it("calculates mean tactical strength", () => {
    const result = calculateTacticalStrength({
      positioning: 60,
      buildUpPlay: 70,
      leadership: 100,
      teamwork: 80,
    });

    expect(result).toBe(77.5);
  });
});
