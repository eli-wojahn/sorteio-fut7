import { describe, expect, it } from "vitest";
import { calculateVersatilityBonus } from "../calculateVersatilityBonus";

describe("calculateVersatilityBonus", () => {
  it("returns zero for one position", () => {
    expect(calculateVersatilityBonus(1)).toBe(0);
  });

  it("adds 0.25 for each additional position", () => {
    expect(calculateVersatilityBonus(2)).toBe(0.25);
    expect(calculateVersatilityBonus(3)).toBe(0.5);
    expect(calculateVersatilityBonus(4)).toBe(0.75);
  });

  it("caps bonus at 1.00", () => {
    expect(calculateVersatilityBonus(5)).toBe(1);
    expect(calculateVersatilityBonus(6)).toBe(1);
    expect(calculateVersatilityBonus(20)).toBe(1);
  });

  it("handles invalid and non-positive values safely", () => {
    expect(calculateVersatilityBonus(0)).toBe(0);
    expect(calculateVersatilityBonus(-5)).toBe(0);
    expect(calculateVersatilityBonus(Number.NaN)).toBe(0);
    expect(calculateVersatilityBonus(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it("uses floor for non-integer totals", () => {
    expect(calculateVersatilityBonus(1.9)).toBe(0);
    expect(calculateVersatilityBonus(2.1)).toBe(0.25);
    expect(calculateVersatilityBonus(4.99)).toBe(0.75);
  });
});
