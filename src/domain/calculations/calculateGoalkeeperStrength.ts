import type { GoalkeeperStrengthAttributes } from "./types";
import { assertScoreInRange, average, roundToTwo } from "./utils";

export function calculateGoalkeeperStrength(attributes: GoalkeeperStrengthAttributes): number {
  assertScoreInRange(attributes.reflexes, "reflexes");
  assertScoreInRange(attributes.goalExit, "goalExit");
  assertScoreInRange(attributes.distribution, "distribution");
  assertScoreInRange(attributes.footPlay, "footPlay");

  return roundToTwo(average([attributes.reflexes, attributes.goalExit, attributes.distribution, attributes.footPlay]));
}
