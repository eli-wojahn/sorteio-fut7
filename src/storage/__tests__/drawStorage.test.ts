import { describe, expect, it } from "vitest";
import type { SmartDrawResult } from "../../features/draw/utils/drawPreparation";
import type { StorageLike } from "../playerStorage";
import { LocalDrawStorage } from "../drawStorage";
import { STORAGE_KEYS, STORAGE_SCHEMA_VERSIONS } from "../storageKeys";
import { DominantFoot, Position } from "../../core/domain/football-domain";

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

function makeLastDraw(): SmartDrawResult {
  return {
    result: {
      teamA: [{ id: "1", name: "Player 1", position: Position.DEFENDER, totalStrength: 80, selected: true }],
      teamB: [{ id: "2", name: "Player 2", position: Position.MIDFIELDER, totalStrength: 75, selected: true }],
      teamAStrength: 80,
      teamBStrength: 75,
      difference: 5,
    },
    lineupId: "lineup-1",
    lineupTitle: "Pelada",
    matchDate: "2026-06-10",
    teamAPlayers: [
      {
        id: "1",
        name: "Player 1",
        position: Position.DEFENDER,
        totalStrength: 80,
        selected: true,
        dominantFoot: DominantFoot.RIGHT,
        secondaryPositions: [Position.WINGER],
        lockedForDraw: true,
        lineupNote: "Capitao",
      },
    ],
    teamBPlayers: [
      {
        id: "2",
        name: "Player 2",
        position: Position.MIDFIELDER,
        totalStrength: 75,
        selected: true,
        dominantFoot: DominantFoot.LEFT,
        secondaryPositions: [],
        lockedForDraw: false,
      },
    ],
  } satisfies SmartDrawResult;
}

describe("LocalDrawStorage", () => {
  it("returns null when storage is empty", () => {
    const storage = new InMemoryStorage();
    const drawStorage = new LocalDrawStorage(storage);

    expect(drawStorage.getLastDraw()).toBeNull();
  });

  it("saveLastDraw and getLastDraw persist and retrieve draw result", () => {
    const storage = new InMemoryStorage();
    const drawStorage = new LocalDrawStorage(storage);
    const draw = makeLastDraw();

    drawStorage.saveLastDraw(draw);

    expect(drawStorage.getLastDraw()).toEqual(draw);
  });

  it("clearLastDraw removes persisted draw", () => {
    const storage = new InMemoryStorage();
    const drawStorage = new LocalDrawStorage(storage);

    drawStorage.saveLastDraw(makeLastDraw());
    drawStorage.clearLastDraw();

    expect(storage.getItem(STORAGE_KEYS.LAST_DRAW_RESULT)).toBeNull();
    expect(drawStorage.getLastDraw()).toBeNull();
  });

  it("handles invalid JSON safely", () => {
    const storage = new InMemoryStorage();
    storage.setItem(STORAGE_KEYS.LAST_DRAW_RESULT, "{invalid json");

    const drawStorage = new LocalDrawStorage(storage);
    expect(drawStorage.getLastDraw()).toBeNull();
  });

  it("stores draw result in versioned payload for future migrations", () => {
    const storage = new InMemoryStorage();
    const drawStorage = new LocalDrawStorage(storage);

    drawStorage.saveLastDraw(makeLastDraw());

    const raw = storage.getItem(STORAGE_KEYS.LAST_DRAW_RESULT);
    expect(raw).not.toBeNull();

    const payload = JSON.parse(raw as string) as { version: number; data: unknown };
    expect(payload.version).toBe(STORAGE_SCHEMA_VERSIONS.LAST_DRAW_RESULT);
    expect(payload.data).not.toBeNull();
  });
});
