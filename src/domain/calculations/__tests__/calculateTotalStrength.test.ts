import { describe, expect, it } from "vitest";
import { calculateTotalStrength } from "../calculateTotalStrength";

describe("calculateTotalStrength", () => {
  it("calculates total strength for STRIKER", () => {
    const result = calculateTotalStrength({
      position: "STRIKER",
      offensive: 80,
      defensive: 60,
      physical: 70,
      tactical: 50,
    });

    expect(result).toBe(67);
  });

  it("calculates total strength for DEFENDER", () => {
    const result = calculateTotalStrength({
      position: "DEFENDER",
      offensive: 80,
      defensive: 60,
      physical: 70,
      tactical: 50,
    });

    expect(result).toBe(63);
  });

  it("calculates total strength for MIDFIELDER", () => {
    const result = calculateTotalStrength({
      position: "MIDFIELDER",
      offensive: 80,
      defensive: 60,
      physical: 70,
      tactical: 50,
    });

    expect(result).toBe(64);
  });

  it("calculates total strength for WINGER", () => {
    const result = calculateTotalStrength({
      position: "WINGER",
      offensive: 80,
      defensive: 60,
      physical: 70,
      tactical: 50,
    });

    expect(result).toBe(67.5);
  });

  it("calculates total strength for PIVOT", () => {
    const result = calculateTotalStrength({
      position: "PIVOT",
      offensive: 80,
      defensive: 60,
      physical: 70,
      tactical: 50,
    });

    expect(result).toBe(69);
  });

  it("maps CENTER_FORWARD to STRIKER weights", () => {
    const result = calculateTotalStrength({
      position: "CENTER_FORWARD",
      offensive: 80,
      defensive: 60,
      physical: 70,
      tactical: 50,
    });

    expect(result).toBe(67);
  });

  it("calculates goalkeeper total strength from goalkeeper-specific attributes", () => {
    const result = calculateTotalStrength({
      position: "GOALKEEPER",
      offensive: 0,
      defensive: 0,
      physical: 0,
      tactical: 0,
      goalkeeper: {
        reflexes: 90,
        goalExit: 80,
        distribution: 70,
        footPlay: 60,
      },
    });

    expect(result).toBe(75);
  });

  it("uses only goalkeeper attributes when position is GOALKEEPER", () => {
    const result = calculateTotalStrength({
      position: "GOALKEEPER",
      offensive: 200,
      defensive: -10,
      physical: 999,
      tactical: -100,
      goalkeeper: {
        reflexes: 90,
        goalExit: 80,
        distribution: 70,
        footPlay: 60,
      },
    });

    expect(result).toBe(75);
  });

  it("rounds outfield total to two decimal places", () => {
    const result = calculateTotalStrength({
      position: "MIDFIELDER",
      offensive: 33.333,
      defensive: 66.666,
      physical: 49.999,
      tactical: 50.001,
    });

    expect(result).toBe(50);
  });

  it("throws when goalkeeper position does not provide goalkeeper attributes", () => {
    expect(() =>
      calculateTotalStrength({
        position: "GOALKEEPER",
        offensive: 70,
        defensive: 70,
        physical: 70,
        tactical: 70,
      }),
    ).toThrowError(/goalkeeper attributes are required/i);
  });
});
