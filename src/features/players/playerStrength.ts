import type { GoalkeeperAttributes, PlayerStrength, Position, GeneralAttributes } from "../../core/domain/football-domain";
import {
  calculateDefensiveStrength,
  calculateGoalkeeperStrength,
  calculateOffensiveStrength,
  calculatePhysicalStrength,
  calculateTacticalStrength,
  calculateTotalStrength,
  calculateVersatilityBonus,
} from "../../domain/calculations";

interface ComputePlayerStrengthInput {
  readonly primaryPosition: Position;
  readonly totalPositions: number;
  readonly generalAttributes: GeneralAttributes;
  readonly goalkeeperAttributes?: GoalkeeperAttributes;
}

function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function computePlayerStrength({
  primaryPosition,
  totalPositions,
  generalAttributes,
  goalkeeperAttributes,
}: ComputePlayerStrengthInput): PlayerStrength {
  const offensiveStrength = calculateOffensiveStrength({
    pass: generalAttributes.pass,
    ballControl: generalAttributes.ballControl,
    shot: generalAttributes.shot,
    finishing: generalAttributes.finishing,
    dribbling: generalAttributes.dribbling,
  });

  const defensiveStrength = calculateDefensiveStrength({
    marking: generalAttributes.marking,
    recovery: generalAttributes.recovery,
    pressure: generalAttributes.pressure,
  });

  const physicalStrength = calculatePhysicalStrength({
    speed: generalAttributes.speed,
    acceleration: generalAttributes.acceleration,
    physicalStrength: generalAttributes.physicalStrength,
    stamina: generalAttributes.stamina,
  });

  const tacticalStrength = calculateTacticalStrength({
    positioning: generalAttributes.positioning,
    buildUpPlay: generalAttributes.buildUpPlay,
    leadership: generalAttributes.leadership,
    teamwork: generalAttributes.teamwork,
  });

  const goalkeeperStrength = goalkeeperAttributes
    ? calculateGoalkeeperStrength({
        reflexes: goalkeeperAttributes.reflexes,
        goalExit: goalkeeperAttributes.goalExit,
        distribution: goalkeeperAttributes.distribution,
        footPlay: goalkeeperAttributes.footPlay,
      })
    : 0;

  const outfieldStrength =
    primaryPosition === "GOALKEEPER"
      ? roundToTwo((offensiveStrength + defensiveStrength + physicalStrength + tacticalStrength) / 4)
      : calculateTotalStrength({
          position: primaryPosition,
          offensive: offensiveStrength,
          defensive: defensiveStrength,
          physical: physicalStrength,
          tactical: tacticalStrength,
        });

  const baseOverallStrength =
    primaryPosition === "GOALKEEPER"
      ? calculateTotalStrength({
          position: primaryPosition,
          offensive: offensiveStrength,
          defensive: defensiveStrength,
          physical: physicalStrength,
          tactical: tacticalStrength,
          goalkeeper: goalkeeperAttributes
            ? {
                reflexes: goalkeeperAttributes.reflexes,
                goalExit: goalkeeperAttributes.goalExit,
                distribution: goalkeeperAttributes.distribution,
                footPlay: goalkeeperAttributes.footPlay,
              }
            : {
                reflexes: 0,
                goalExit: 0,
                distribution: 0,
                footPlay: 0,
              },
        })
      : outfieldStrength;

  // Versatility bonus is always applied after base position strength calculation.
  const versatilityBonus = calculateVersatilityBonus(totalPositions);
  const overallStrength = roundToTwo(baseOverallStrength + versatilityBonus);

  return {
    offensiveStrength,
    defensiveStrength,
    physicalStrength,
    tacticalStrength,
    outfieldStrength,
    goalkeeperStrength,
    overallStrength,
    calculatedAt: new Date().toISOString() as PlayerStrength["calculatedAt"],
  };
}