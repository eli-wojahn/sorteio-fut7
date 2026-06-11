export const STORAGE_NAMESPACE = "sorteador-inteligente-times";

export const STORAGE_KEYS = {
  PLAYERS: `${STORAGE_NAMESPACE}:players`,
  CURRENT_LINEUP: `${STORAGE_NAMESPACE}:current-lineup`,
  LAST_DRAW_RESULT: `${STORAGE_NAMESPACE}:last-draw-result`,
  TACTICAL_LAYOUTS: `${STORAGE_NAMESPACE}:tactical-layouts`,
} as const;

export const STORAGE_SCHEMA_VERSIONS = {
  PLAYERS: 4,
  CURRENT_LINEUP: 1,
  LAST_DRAW_RESULT: 1,
  TACTICAL_LAYOUTS: 1,
} as const;

export interface VersionedPayload<T> {
  readonly version: number;
  readonly updatedAt: string;
  readonly data: T;
}

export type MigrationMap<T> = Record<number, (legacyData: unknown) => T>;
