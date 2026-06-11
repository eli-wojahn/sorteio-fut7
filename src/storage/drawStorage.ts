import type { SmartDrawResult } from "../features/draw/utils/drawPreparation";
import type { StorageLike } from "./playerStorage";
import { MigrationMap, STORAGE_KEYS, STORAGE_SCHEMA_VERSIONS, VersionedPayload } from "./storageKeys";

export interface DrawStorage {
  getLastDraw(): SmartDrawResult | null;
  saveLastDraw(result: SmartDrawResult): void;
  clearLastDraw(): void;
}

const DRAW_MIGRATIONS: MigrationMap<SmartDrawResult | null> = {};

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

export class LocalDrawStorage implements DrawStorage {
  constructor(private readonly storage: StorageLike | null = getDefaultStorage()) {}

  getLastDraw(): SmartDrawResult | null {
    const rawValue = this.storage?.getItem(STORAGE_KEYS.LAST_DRAW_RESULT) ?? null;
    const decoded = decodeVersionedPayload(rawValue, STORAGE_SCHEMA_VERSIONS.LAST_DRAW_RESULT, null, DRAW_MIGRATIONS);

    return decoded ?? null;
  }

  saveLastDraw(result: SmartDrawResult): void {
    if (!this.storage) {
      return;
    }

    const payload = createVersionedPayload(result, STORAGE_SCHEMA_VERSIONS.LAST_DRAW_RESULT);
    this.storage.setItem(STORAGE_KEYS.LAST_DRAW_RESULT, JSON.stringify(payload));
  }

  clearLastDraw(): void {
    this.storage?.removeItem(STORAGE_KEYS.LAST_DRAW_RESULT);
  }
}
