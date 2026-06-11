import { describe, expect, it } from "vitest";
import { calculateDefensiveStrength } from "../calculateDefensiveStrength";

describe("calculateDefensiveStrength", () => {
  it("calculates mean defensive strength", () => {
    const result = calculateDefensiveStrength({
      marking: 60,
      recovery: 70,
      pressure: 80,
    });

    expect(result).toBe(70);
  });
});
