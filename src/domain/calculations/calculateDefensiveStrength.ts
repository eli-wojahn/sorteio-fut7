import type { DefensiveAttributes } from "./types";
import { assertScoreInRange, average, roundToTwo } from "./utils";

export function calculateDefensiveStrength(attributes: DefensiveAttributes): number {
  assertScoreInRange(attributes.marking, "marking");
  assertScoreInRange(attributes.recovery, "recovery");
  assertScoreInRange(attributes.pressure, "pressure");

  return roundToTwo(average([attributes.marking, attributes.recovery, attributes.pressure]));
}
