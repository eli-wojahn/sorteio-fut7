import { describe, expect, it } from "vitest";
import { LocalPlayerStorage, StorageLike } from "../playerStorage";
import { STORAGE_KEYS, STORAGE_SCHEMA_VERSIONS } from "../storageKeys";
import { DominantFoot, Player, PlayerStatus, Position } from "../../core/domain/football-domain";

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

function makePlayer(id: string, nickname = "Player"): Player {
  return {
    id: id as Player["id"],
    createdAt: "2026-06-10T00:00:00.000Z" as Player["createdAt"],
    updatedAt: "2026-06-10T00:00:00.000Z" as Player["updatedAt"],
    nickname,
    age: 29,
    weight: 78,
    dominantFoot: DominantFoot.RIGHT,
    positions: {
      primary: Position.MIDFIELDER,
      secondary: [Position.WINGER],
    },
    status: PlayerStatus.ACTIVE,
    generalAttributes: {
      pass: 80,
      ballControl: 76,
      shot: 70,
      finishing: 74,
      dribbling: 75,
      marking: 65,
      recovery: 60,
      pressure: 78,
      speed: 72,
      acceleration: 70,
      physicalStrength: 68,
      stamina: 79,
      positioning: 78,
      buildUpPlay: 77,
      leadership: 66,
      teamwork: 85,
    },
    strength: {
      offensiveStrength: 75,
      defensiveStrength: 68,
      physicalStrength: 73,
      tacticalStrength: 76,
      outfieldStrength: 78,
      goalkeeperStrength: 0,
      overallStrength: 78,
      calculatedAt: "2026-06-10T00:00:00.000Z" as Player["strength"]["calculatedAt"],
    },
  };
}

describe("LocalPlayerStorage", () => {
  it("returns empty array when storage is empty", () => {
    const storage = new InMemoryStorage();
    const playerStorage = new LocalPlayerStorage(storage);

    expect(playerStorage.getAll()).toEqual([]);
  });

  it("save and getById persist and retrieve player", () => {
    const storage = new InMemoryStorage();
    const playerStorage = new LocalPlayerStorage(storage);
    const player = makePlayer("p1", "Ney");

    playerStorage.save(player);

    expect(playerStorage.getById("p1")).toEqual(player);
    expect(playerStorage.getAll()).toHaveLength(1);
  });

  it("throws when saving duplicated player id", () => {
    const storage = new InMemoryStorage();
    const playerStorage = new LocalPlayerStorage(storage);
    const player = makePlayer("p1");

    playerStorage.save(player);

    expect(() => playerStorage.save(player)).toThrowError(/already exists/i);
  });

  it("updates an existing player", () => {
    const storage = new InMemoryStorage();
    const playerStorage = new LocalPlayerStorage(storage);

    playerStorage.save(makePlayer("p1", "Old"));
    playerStorage.update(makePlayer("p1", "New"));

    expect(playerStorage.getById("p1")?.nickname).toBe("New");
  });

  it("throws when update target is missing", () => {
    const storage = new InMemoryStorage();
    const playerStorage = new LocalPlayerStorage(storage);

    expect(() => playerStorage.update(makePlayer("missing"))).toThrowError(/not found/i);
  });

  it("remove deletes player by id", () => {
    const storage = new InMemoryStorage();
    const playerStorage = new LocalPlayerStorage(storage);

    playerStorage.save(makePlayer("p1"));
    playerStorage.save(makePlayer("p2"));
    playerStorage.remove("p1");

    expect(playerStorage.getById("p1")).toBeNull();
    expect(playerStorage.getAll()).toHaveLength(1);
  });

  it("clear removes key from storage", () => {
    const storage = new InMemoryStorage();
    const playerStorage = new LocalPlayerStorage(storage);

    playerStorage.save(makePlayer("p1"));
    playerStorage.clear();

    expect(storage.getItem(STORAGE_KEYS.PLAYERS)).toBeNull();
  });

  it("handles invalid JSON safely", () => {
    const storage = new InMemoryStorage();
    storage.setItem(STORAGE_KEYS.PLAYERS, "{invalid json");

    const playerStorage = new LocalPlayerStorage(storage);
    expect(playerStorage.getAll()).toEqual([]);
  });

  it("stores players in versioned payload for future migrations", () => {
    const storage = new InMemoryStorage();
    const playerStorage = new LocalPlayerStorage(storage);

    playerStorage.save(makePlayer("p1"));

    const raw = storage.getItem(STORAGE_KEYS.PLAYERS);
    expect(raw).not.toBeNull();

    const payload = JSON.parse(raw as string) as { version: number; data: unknown[] };
    expect(payload.version).toBe(STORAGE_SCHEMA_VERSIONS.PLAYERS);
    expect(Array.isArray(payload.data)).toBe(true);
  });

  it("migrates legacy player attributes to the new model", () => {
    const storage = new InMemoryStorage();
    storage.setItem(
      STORAGE_KEYS.PLAYERS,
      JSON.stringify({
        version: 3,
        updatedAt: "2026-06-10T00:00:00.000Z",
        data: [
          {
            ...makePlayer("legacy-1"),
            generalAttributes: {
              pass: 70,
              shot: 60,
              dribbling: 50,
              ballControl: 55,
              finishing: 65,
              buildUpPlay: 75,
              marking: 68,
              readingGame: 77,
              trackingBack: 66,
              strength: 72,
              speed: 73,
              acceleration: 74,
              stamina: 76,
              teamwork: 78,
              leadership: 79,
            },
            goalkeeperAttributes: {
              reflexes: 80,
              goalExit: 81,
              ballDistribution: 82,
              footPlay: 83,
            },
          },
        ],
      }),
    );

    const playerStorage = new LocalPlayerStorage(storage);
    const players = playerStorage.getAll();

    expect(players).toHaveLength(1);
    expect(players[0].generalAttributes).toMatchObject({
      recovery: 66,
      pressure: 77,
      physicalStrength: 72,
      positioning: 77,
      buildUpPlay: 75,
    });
    expect(players[0].goalkeeperAttributes?.distribution).toBe(82);
  });
});
