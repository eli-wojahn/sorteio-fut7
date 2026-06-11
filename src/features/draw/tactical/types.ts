import type { TeamDisplayPlayer } from "../utils/drawPreparation";

export const STARTER_SLOTS = [
  "GOALKEEPER",
  "LEFT_DEF",
  "RIGHT_DEF",
  "LEFT_MID",
  "RIGHT_MID",
  "STRIKER",
] as const;

export type TacticalSlot = (typeof STARTER_SLOTS)[number];

export interface SlotCoordinates {
  readonly x: number;
  readonly y: number;
}

export const SLOT_COORDINATES: Record<TacticalSlot, SlotCoordinates> = {
  GOALKEEPER: { x: 50, y: 86 },
  LEFT_DEF: { x: 34, y: 68 },
  RIGHT_DEF: { x: 66, y: 68 },
  LEFT_MID: { x: 32, y: 48 },
  RIGHT_MID: { x: 68, y: 48 },
  STRIKER: { x: 50, y: 26 },
};

export interface TacticalLayout {
  readonly slots: Record<TacticalSlot, string | null>;
  readonly bench: ReadonlyArray<string | null>;
}

export interface TacticalFormation {
  readonly slots: Record<TacticalSlot, TeamDisplayPlayer | null>;
  readonly bench: TeamDisplayPlayer[];
}

export type PlayerLocation =
  | { readonly kind: "slot"; readonly slot: TacticalSlot }
  | { readonly kind: "bench"; readonly index: number };
