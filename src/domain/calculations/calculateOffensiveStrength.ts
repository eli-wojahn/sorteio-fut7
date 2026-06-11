import type { OffensiveAttributes } from "./types";
import { assertScoreInRange, average, roundToTwo } from "./utils";

export function calculateOffensiveStrength(attributes: OffensiveAttributes): number {
  assertScoreInRange(attributes.pass, "pass");
  assertScoreInRange(attributes.ballControl, "ballControl");
  assertScoreInRange(attributes.shot, "shot");
  assertScoreInRange(attributes.finishing, "finishing");
  assertScoreInRange(attributes.dribbling, "dribbling");

  return roundToTwo(
    average([
      attributes.pass,
      attributes.ballControl,
      attributes.shot,
      attributes.finishing,
      attributes.dribbling,
    ]),
  );
}
