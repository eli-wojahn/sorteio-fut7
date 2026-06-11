import type { TacticalLayout } from "../features/draw/tactical/types";
import type { StorageLike } from "./playerStorage";
import { MigrationMap, STORAGE_KEYS, STORAGE_SCHEMA_VERSIONS, VersionedPayload } from "./storageKeys";

interface TacticalEntry {
  readonly playerIds: readonly string[];
  readonly layout: TacticalLayout;
}

interface TacticalStorageData {
  readonly entries: Record<string, TacticalEntry>;
}

export interface TacticalStorage {
  getLayout(key: string, playerIds: readonly string[]): TacticalLayout | null;
  saveLayout(key: string, playerIds: readonly string[], layout: TacticalLayout): void;
  clearLayout(key: string): void;
}

const TACTICAL_MIGRATIONS: MigrationMap<TacticalStorageData> = {
  0: (legacy) => {
    if (!legacy || typeof legacy !== "object") {
      return { entries: {} };
    }

    const record = legacy as Record<string, unknown>;
    const entries = (record.entries ?? record) as Record<string, TacticalEntry>;

    return { entries };
  },
};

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

function normalizePlayerIds(playerIds: readonly string[]): string[] {
  return [...playerIds].sort((left, right) => left.localeCompare(right));
}

function areSamePlayers(left: readonly string[], right: readonly string[]): boolean {
  if (left.length !== right.length) {
    return false;
  }

  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) {
      return false;
    }
  }

  return true;
}

export class LocalTacticalStorage implements TacticalStorage {
  constructor(private readonly storage: StorageLike | null = getDefaultStorage()) {}

  private readData(): TacticalStorageData {
    const rawValue = this.storage?.getItem(STORAGE_KEYS.TACTICAL_LAYOUTS) ?? null;

    return decodeVersionedPayload(
      rawValue,
      STORAGE_SCHEMA_VERSIONS.TACTICAL_LAYOUTS,
      { entries: {} },
      TACTICAL_MIGRATIONS,
    );
  }

  private writeData(data: TacticalStorageData): void {
    if (!this.storage) {
      return;
    }

    const payload = createVersionedPayload(data, STORAGE_SCHEMA_VERSIONS.TACTICAL_LAYOUTS);
    this.storage.setItem(STORAGE_KEYS.TACTICAL_LAYOUTS, JSON.stringify(payload));
  }

  getLayout(key: string, playerIds: readonly string[]): TacticalLayout | null {
    const data = this.readData();
    const entry = data.entries[key];

    if (!entry) {
      return null;
    }

    const expectedPlayers = normalizePlayerIds(playerIds);
    if (!areSamePlayers(entry.playerIds, expectedPlayers)) {
      return null;
    }

    return entry.layout;
  }

  saveLayout(key: string, playerIds: readonly string[], layout: TacticalLayout): void {
    const data = this.readData();

    this.writeData({
      entries: {
        ...data.entries,
        [key]: {
          playerIds: normalizePlayerIds(playerIds),
          layout,
        },
      },
    });
  }

  clearLayout(key: string): void {
    const data = this.readData();

    if (!(key in data.entries)) {
      return;
    }

    const nextEntries = { ...data.entries };
    delete nextEntries[key];
    this.writeData({ entries: nextEntries });
  }
}
