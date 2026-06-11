import type { DailyLineup } from "../core/domain/football-domain";
import type { StorageLike } from "./playerStorage";
import { MigrationMap, STORAGE_KEYS, STORAGE_SCHEMA_VERSIONS, VersionedPayload } from "./storageKeys";

export interface LineupStorage {
  getCurrentLineup(): DailyLineup | null;
  saveCurrentLineup(lineup: DailyLineup): void;
  clearCurrentLineup(): void;
}

const CURRENT_LINEUP_MIGRATIONS: MigrationMap<DailyLineup | null> = {};

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined" || !window.localStorage) {
    return null;
  }

  return window.localStorage;
}

function createVersionedPayload<T>(data: T, version: number): VersionedPayload<T> {
  return {
    version,
    updatedAt: new Date().toISOString(),
    data,
  };
}

function isVersionedPayload(value: unknown): value is VersionedPayload<unknown> {
  if (!value || typeof value !== "object") {
    return false;
  }

  const parsed = value as Partial<VersionedPayload<unknown>>;
  return typeof parsed.version === "number" && "data" in parsed;
}

function decodeVersionedPayload<T>(
  rawValue: string | null,
  currentVersion: number,
  fallback: T,
  migrations: MigrationMap<T>,
): T {
  if (!rawValue) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(rawValue) as unknown;

    if (isVersionedPayload(parsed)) {
      if (parsed.version === currentVersion) {
        return parsed.data as T;
      }

      if (parsed.version < currentVersion && migrations[parsed.version]) {
        return migrations[parsed.version](parsed.data);
      }

      return fallback;
    }

    if (migrations[0]) {
      return migrations[0](parsed);
    }

    return fallback;
  } catch {
    return fallback;
  }
}

export class LocalLineupStorage implements LineupStorage {
  constructor(private readonly storage: StorageLike | null = getDefaultStorage()) {}

  getCurrentLineup(): DailyLineup | null {
    const rawValue = this.storage?.getItem(STORAGE_KEYS.CURRENT_LINEUP) ?? null;
    const decoded = decodeVersionedPayload(
      rawValue,
      STORAGE_SCHEMA_VERSIONS.CURRENT_LINEUP,
      null,
      CURRENT_LINEUP_MIGRATIONS,
    );

    return decoded ?? null;
  }

  saveCurrentLineup(lineup: DailyLineup): void {
    if (!this.storage) {
      return;
    }

    const payload = createVersionedPayload(lineup, STORAGE_SCHEMA_VERSIONS.CURRENT_LINEUP);
    this.storage.setItem(STORAGE_KEYS.CURRENT_LINEUP, JSON.stringify(payload));
  }

  clearCurrentLineup(): void {
    this.storage?.removeItem(STORAGE_KEYS.CURRENT_LINEUP);
  }
}
