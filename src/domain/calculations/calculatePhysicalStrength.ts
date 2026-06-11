import type { PhysicalAttributes } from "./types";
import { assertScoreInRange, average, roundToTwo } from "./utils";

export function calculatePhysicalStrength(attributes: PhysicalAttributes): number {
  assertScoreInRange(attributes.speed, "speed");
  assertScoreInRange(attributes.acceleration, "acceleration");
  assertScoreInRange(attributes.physicalStrength, "physicalStrength");
  assertScoreInRange(attributes.stamina, "stamina");

  return roundToTwo(average([attributes.speed, attributes.acceleration, attributes.physicalStrength, attributes.stamina]));
}
