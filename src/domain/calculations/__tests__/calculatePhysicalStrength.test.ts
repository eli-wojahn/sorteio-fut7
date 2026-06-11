import { describe, expect, it } from "vitest";
import { calculatePhysicalStrength } from "../calculatePhysicalStrength";

describe("calculatePhysicalStrength", () => {
  it("calculates mean physical strength", () => {
    const result = calculatePhysicalStrength({
      speed: 70,
      acceleration: 100,
      physicalStrength: 80,
      stamina: 90,
    });

    expect(result).toBe(85);
  });
});
