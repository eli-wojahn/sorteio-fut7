import { Position } from "@/src/core/domain/football-domain";

export type AttributeScore = number;

export interface OffensiveAttributes {
  readonly pass: AttributeScore;
  readonly ballControl: AttributeScore;
  readonly shot: AttributeScore;
  readonly finishing: AttributeScore;
  readonly dribbling: AttributeScore;
}

export interface DefensiveAttributes {
  readonly marking: AttributeScore;
  readonly recovery: AttributeScore;
  readonly pressure: AttributeScore;
}

export interface PhysicalAttributes {
  readonly speed: AttributeScore;
  readonly acceleration: AttributeScore;
  readonly physicalStrength: AttributeScore;
  readonly stamina: AttributeScore;
}

export interface TacticalAttributes {
  readonly positioning: AttributeScore;
  readonly buildUpPlay: AttributeScore;
  readonly leadership: AttributeScore;
  readonly teamwork: AttributeScore;
}

export interface GoalkeeperStrengthAttributes {
  readonly reflexes: AttributeScore;
  readonly goalExit: AttributeScore;
  readonly distribution: AttributeScore;
  readonly footPlay: AttributeScore;
}

export type CalculationPrimaryPosition =
  | "STRIKER"
  | "CENTER_FORWARD"
  | "MIDFIELDER"
  | "WINGER"
  | "DEFENDER"
  | "PIVOT"
  | "GOALKEEPER"
  | Position;

export interface OutfieldStrengthBreakdown {
  readonly offensive: number;
  readonly defensive: number;
  readonly physical: number;
  readonly tactical: number;
}

export interface TotalStrengthInput {
  readonly position: CalculationPrimaryPosition;
  readonly offensive: number;
  readonly defensive: number;
  readonly physical: number;
  readonly tactical: number;
  readonly goalkeeper?: GoalkeeperStrengthAttributes;
}
