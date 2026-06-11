import { describe, expect, it } from "vitest";
import { LocalLineupStorage } from "../lineupStorage";
import type { StorageLike } from "../playerStorage";
import { STORAGE_KEYS, STORAGE_SCHEMA_VERSIONS } from "../storageKeys";
import { AvailabilityStatus, DailyLineup, LineupStatus, Position } from "../../core/domain/football-domain";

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

function makeLineup(id: string): DailyLineup {
  return {
    id: id as DailyLineup["id"],
    createdAt: "2026-06-10T00:00:00.000Z" as DailyLineup["createdAt"],
    updatedAt: "2026-06-10T00:00:00.000Z" as DailyLineup["updatedAt"],
    matchDate: "2026-06-10" as DailyLineup["matchDate"],
    title: "Pelada de Quarta",
    status: LineupStatus.DRAFT,
    entries: [
      {
        entryId: "entry-1" as DailyLineup["entries"][number]["entryId"],
        playerId: "player-1" as DailyLineup["entries"][number]["playerId"],
        availability: AvailabilityStatus.CONFIRMED,
        preferredPosition: Position.MIDFIELDER,
        confirmedPosition: Position.MIDFIELDER,
        lockedForDraw: false,
      },
    ],
  };
}

describe("LocalLineupStorage", () => {
  it("returns null when storage is empty", () => {
    const storage = new InMemoryStorage();
    const lineupStorage = new LocalLineupStorage(storage);

    expect(lineupStorage.getCurrentLineup()).toBeNull();
  });

  it("saveCurrentLineup and getCurrentLineup persist and retrieve lineup", () => {
    const storage = new InMemoryStorage();
    const lineupStorage = new LocalLineupStorage(storage);
    const lineup = makeLineup("l1");

    lineupStorage.saveCurrentLineup(lineup);

    expect(lineupStorage.getCurrentLineup()).toEqual(lineup);
  });

  it("clearCurrentLineup removes persisted lineup", () => {
    const storage = new InMemoryStorage();
    const lineupStorage = new LocalLineupStorage(storage);

    lineupStorage.saveCurrentLineup(makeLineup("l1"));
    lineupStorage.clearCurrentLineup();

    expect(storage.getItem(STORAGE_KEYS.CURRENT_LINEUP)).toBeNull();
    expect(lineupStorage.getCurrentLineup()).toBeNull();
  });

  it("handles invalid JSON safely", () => {
    const storage = new InMemoryStorage();
    storage.setItem(STORAGE_KEYS.CURRENT_LINEUP, "{invalid json");

    const lineupStorage = new LocalLineupStorage(storage);
    expect(lineupStorage.getCurrentLineup()).toBeNull();
  });

  it("stores lineup in versioned payload for future migrations", () => {
    const storage = new InMemoryStorage();
    const lineupStorage = new LocalLineupStorage(storage);

    lineupStorage.saveCurrentLineup(makeLineup("l1"));

    const raw = storage.getItem(STORAGE_KEYS.CURRENT_LINEUP);
    expect(raw).not.toBeNull();

    const payload = JSON.parse(raw as string) as { version: number; data: unknown };
    expect(payload.version).toBe(STORAGE_SCHEMA_VERSIONS.CURRENT_LINEUP);
    expect(payload.data).not.toBeNull();
  });
});
