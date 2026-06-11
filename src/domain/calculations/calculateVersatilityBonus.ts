import { roundToTwo } from "./utils";

const BONUS_PER_ADDITIONAL_POSITION = 0.25;
const MAX_VERSATILITY_BONUS = 1;

/**
 * Versatility bonus based on total playable positions (primary + secondary).
 *
 * Rule:
 * - 1 position: +0.00
 * - 2 positions: +0.25
 * - 3 positions: +0.50
 * - 4 positions: +0.75
 * - 5+ positions: +1.00 (cap)
 */
export function calculateVersatilityBonus(totalPositions: number): number {
  if (!Number.isFinite(totalPositions) || totalPositions <= 1) {
    return 0;
  }

  const additionalPositions = Math.floor(totalPositions) - 1;
  const rawBonus = additionalPositions * BONUS_PER_ADDITIONAL_POSITION;

  return roundToTwo(Math.min(rawBonus, MAX_VERSATILITY_BONUS));
}