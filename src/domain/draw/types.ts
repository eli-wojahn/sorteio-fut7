import { Position } from "../../core/domain/football-domain";

export interface Player {
  readonly id: string;
  readonly name: string;
  readonly position: Position;
  readonly totalStrength: number;
  readonly selected: boolean;
}

export interface DrawResult {
  readonly teamA: Player[];
  readonly teamB: Player[];
  readonly teamAStrength: number;
  readonly teamBStrength: number;
  readonly difference: number;
}

export interface TeamPair {
  readonly teamA: Player[];
  readonly teamB: Player[];
}
