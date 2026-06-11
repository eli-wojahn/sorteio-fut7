import { describe, expect, it } from "vitest";
import type { TacticalLayout } from "../../features/draw/tactical/types";
import type { StorageLike } from "../playerStorage";
import { LocalTacticalStorage } from "../tacticalStorage";
import { STORAGE_KEYS, STORAGE_SCHEMA_VERSIONS } from "../storageKeys";

class InMemoryStorage implements StorageLike {
  private readonly map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

const tacticalLayout: TacticalLayout = {
  slots: {
    GOALKEEPER: "gk",
    LEFT_DEF: "d1",
    RIGHT_DEF: "d2",
    LEFT_MID: "m1",
    RIGHT_MID: "w1",
    STRIKER: "s1",
  },
  bench: ["r1", "r2"],
};

describe("LocalTacticalStorage", () => {
  it("persists and retrieves layout for same team players", () => {
    const storage = new InMemoryStorage();
    const tacticalStorage = new LocalTacticalStorage(storage);

    tacticalStorage.saveLayout("lineup-1:A", ["gk", "d1", "d2", "m1", "w1", "s1", "r1", "r2"], tacticalLayout);

    const loaded = tacticalStorage.getLayout("lineup-1:A", ["gk", "d1", "d2", "m1", "w1", "s1", "r1", "r2"]);
    expect(loaded).toEqual(tacticalLayout);
  });

  it("returns null when player set differs", () => {
    const storage = new InMemoryStorage();
    const tacticalStorage = new LocalTacticalStorage(storage);

    tacticalStorage.saveLayout("lineup-1:A", ["gk", "d1", "d2", "m1", "w1", "s1", "r1", "r2"], tacticalLayout);

    const loaded = tacticalStorage.getLayout("lineup-1:A", ["gk", "d1", "d2", "m1", "w1", "s1", "r1"]);
    expect(loaded).toBeNull();
  });

  it("clears only requested key", () => {
    const storage = new InMemoryStorage();
    const tacticalStorage = new LocalTacticalStorage(storage);

    tacticalStorage.saveLayout("lineup-1:A", ["gk", "d1"], tacticalLayout);
    tacticalStorage.saveLayout("lineup-1:B", ["gk", "d1"], tacticalLayout);

    tacticalStorage.clearLayout("lineup-1:A");

    expect(tacticalStorage.getLayout("lineup-1:A", ["gk", "d1"])).toBeNull();
    expect(tacticalStorage.getLayout("lineup-1:B", ["gk", "d1"])).toEqual(tacticalLayout);
  });

  it("stores versioned payload", () => {
    const storage = new InMemoryStorage();
    const tacticalStorage = new LocalTacticalStorage(storage);

    tacticalStorage.saveLayout("lineup-1:A", ["gk", "d1"], tacticalLayout);

    const raw = storage.getItem(STORAGE_KEYS.TACTICAL_LAYOUTS);
    expect(raw).not.toBeNull();

    const payload = JSON.parse(raw as string) as { version: number; data: unknown };
    expect(payload.version).toBe(STORAGE_SCHEMA_VERSIONS.TACTICAL_LAYOUTS);
    expect(payload.data).not.toBeNull();
  });
});
