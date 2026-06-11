import type { TacticalAttributes } from "./types";
import { assertScoreInRange, average, roundToTwo } from "./utils";

export function calculateTacticalStrength(attributes: TacticalAttributes): number {
  assertScoreInRange(attributes.positioning, "positioning");
  assertScoreInRange(attributes.buildUpPlay, "buildUpPlay");
  assertScoreInRange(attributes.leadership, "leadership");
  assertScoreInRange(attributes.teamwork, "teamwork");

  return roundToTwo(
    average([
      attributes.positioning,
      attributes.buildUpPlay,
      attributes.leadership,
      attributes.teamwork,
    ]),
  );
}
