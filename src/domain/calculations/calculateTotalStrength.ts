import type { CalculationPrimaryPosition, TotalStrengthInput } from "./types";
import { calculateGoalkeeperStrength } from "./calculateGoalkeeperStrength";
import { assertScoreInRange, roundToTwo } from "./utils";

const OUTFIELD_WEIGHTS: Record<
  "STRIKER" | "MIDFIELDER" | "WINGER" | "DEFENDER" | "PIVOT",
  { offensive: number; defensive: number; physical: number; tactical: number }
> = {
  STRIKER: { offensive: 0.4, defensive: 0.1, physical: 0.2, tactical: 0.3 },
  MIDFIELDER: { offensive: 0.25, defensive: 0.25, physical: 0.2, tactical: 0.3 },
  WINGER: { offensive: 0.3, defensive: 0.15, physical: 0.35, tactical: 0.2 },
  DEFENDER: { offensive: 0.1, defensive: 0.4, physical: 0.3, tactical: 0.2 },
  PIVOT: { offensive: 0.4, defensive: 0.1, physical: 0.3, tactical: 0.2 },
};

function normalizePosition(position: CalculationPrimaryPosition): keyof typeof OUTFIELD_WEIGHTS | "GOALKEEPER" {
  switch (position) {
    case "STRIKER":
    case "CENTER_FORWARD":
      return "STRIKER";
    case "MIDFIELDER":
    case "WINGER":
    case "DEFENDER":
    case "PIVOT":
    case "GOALKEEPER":
      return position;
    default:
      return "MIDFIELDER";
  }
}

export function calculateTotalStrength(input: TotalStrengthInput): number {
  const normalizedPosition = normalizePosition(input.position);

  if (normalizedPosition === "GOALKEEPER") {
    if (!input.goalkeeper) {
      throw new Error("goalkeeper attributes are required for GOALKEEPER.");
    }

    return calculateGoalkeeperStrength(input.goalkeeper);
  }

  assertScoreInRange(input.offensive, "offensive");
  assertScoreInRange(input.defensive, "defensive");
  assertScoreInRange(input.physical, "physical");
  assertScoreInRange(input.tactical, "tactical");

  const weights = OUTFIELD_WEIGHTS[normalizedPosition];
  const total =
    input.offensive * weights.offensive +
    input.defensive * weights.defensive +
    input.physical * weights.physical +
    input.tactical * weights.tactical;

  return roundToTwo(total);
}
