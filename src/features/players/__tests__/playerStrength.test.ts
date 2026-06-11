import { describe, expect, it } from "vitest";
import { Position, type GeneralAttributes } from "../../../core/domain/football-domain";
import { computePlayerStrength } from "../playerStrength";

const baselineGeneralAttributes: GeneralAttributes = {
  pass: 77.5,
  ballControl: 77.5,
  shot: 77.5,
  finishing: 77.5,
  dribbling: 77.5,
  marking: 77.5,
  recovery: 77.5,
  pressure: 77.5,
  speed: 77.5,
  acceleration: 77.5,
  physicalStrength: 77.5,
  stamina: 77.5,
  positioning: 77.5,
  buildUpPlay: 77.5,
  leadership: 77.5,
  teamwork: 77.5,
};

describe("computePlayerStrength versatility bonus", () => {
  it("adds +0.25 with 2 total positions", () => {
    const result = computePlayerStrength({
      primaryPosition: Position.MIDFIELDER,
      totalPositions: 2,
      generalAttributes: baselineGeneralAttributes,
    });

    expect(result.outfieldStrength).toBe(77.5);
    expect(result.overallStrength).toBe(77.75);
  });

  it("adds +0.50 with 3 total positions", () => {
    const result = computePlayerStrength({
      primaryPosition: Position.MIDFIELDER,
      totalPositions: 3,
      generalAttributes: baselineGeneralAttributes,
    });

    expect(result.overallStrength).toBe(78);
  });

  it("applies capped bonus of +1.00 maximum", () => {
    const result = computePlayerStrength({
      primaryPosition: Position.MIDFIELDER,
      totalPositions: 10,
      generalAttributes: baselineGeneralAttributes,
    });

    expect(result.overallStrength).toBe(78.5);
  });

  it("applies bonus for goalkeepers after goalkeeper-only base strength", () => {
    const result = computePlayerStrength({
      primaryPosition: Position.GOALKEEPER,
      totalPositions: 2,
      generalAttributes: baselineGeneralAttributes,
      goalkeeperAttributes: {
        reflexes: 80,
        goalExit: 80,
        distribution: 80,
        footPlay: 80,
      },
    });

    expect(result.goalkeeperStrength).toBe(80);
    expect(result.overallStrength).toBe(80.25);
  });
});
