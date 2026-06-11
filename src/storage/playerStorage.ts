import type { Player } from "../core/domain/football-domain";
import { MigrationMap, STORAGE_KEYS, STORAGE_SCHEMA_VERSIONS, VersionedPayload } from "./storageKeys";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface PlayerStorage {
  getAll(): Player[];
  getById(id: Player["id"] | string): Player | null;
  save(player: Player): void;
  update(player: Player): void;
  remove(id: Player["id"] | string): void;
  clear(): void;
}

interface LegacyPlayerRecord {
  readonly id: Player["id"];
  readonly createdAt: Player["createdAt"];
  readonly updatedAt: Player["updatedAt"];
  readonly nickname: string;
  readonly fullName?: string;
  readonly age: number;
  readonly weight: number;
  readonly dominantFoot: Player["dominantFoot"];
  readonly positions: Player["positions"];
  readonly status: Player["status"];
  readonly generalAttributes: {
    readonly passing?: number;
    readonly shooting?: number;
    readonly dribbling?: number;
    readonly marking?: number;
    readonly tackling?: number;
    readonly positioning?: number;
    readonly pace?: number;
    readonly stamina?: number;
    readonly teamwork?: number;
    readonly decisionMaking?: number;
    readonly pass?: number;
    readonly ballControl?: number;
    readonly shot?: number;
    readonly finishing?: number;
    readonly recovery?: number;
    readonly pressure?: number;
    readonly speed?: number;
    readonly acceleration?: number;
    readonly physicalStrength?: number;
    readonly buildUpPlay?: number;
    readonly leadership?: number;
    readonly trackingBack?: number;
    readonly readingGame?: number;
    readonly strength?: number;
  };
  readonly goalkeeperAttributes?: {
    readonly reflexes?: number;
    readonly diving?: number;
    readonly handling?: number;
    readonly oneOnOne?: number;
    readonly distribution?: number;
    readonly aerialControl?: number;
    readonly communication?: number;
    readonly goalExit?: number;
    readonly ballDistribution?: number;
    readonly footPlay?: number;
  };
  readonly strength: {
    readonly offensiveStrength?: number;
    readonly defensiveStrength?: number;
    readonly physicalStrength?: number;
    readonly tacticalStrength?: number;
    readonly outfieldStrength: number;
    readonly goalkeeperStrength: number;
    readonly overallStrength: number;
    readonly calculatedAt: Player["strength"]["calculatedAt"];
  };
}

function normalizeGeneralAttributes(generalAttributes: LegacyPlayerRecord["generalAttributes"]): Player["generalAttributes"] {
  return {
    pass: generalAttributes.pass ?? generalAttributes.passing ?? 0,
    ballControl: generalAttributes.ballControl ?? generalAttributes.dribbling ?? 0,
    shot: generalAttributes.shot ?? generalAttributes.shooting ?? 0,
    finishing: generalAttributes.finishing ?? generalAttributes.shooting ?? 0,
    dribbling: generalAttributes.dribbling ?? 0,
    marking: generalAttributes.marking ?? 0,
    recovery: generalAttributes.recovery ?? generalAttributes.trackingBack ?? generalAttributes.tackling ?? 0,
    pressure: generalAttributes.pressure ?? generalAttributes.readingGame ?? generalAttributes.positioning ?? 0,
    speed: generalAttributes.speed ?? generalAttributes.pace ?? 0,
    acceleration: generalAttributes.acceleration ?? generalAttributes.speed ?? generalAttributes.pace ?? 0,
    physicalStrength: generalAttributes.physicalStrength ?? generalAttributes.strength ?? 0,
    stamina: generalAttributes.stamina ?? 0,
    positioning: generalAttributes.positioning ?? generalAttributes.readingGame ?? generalAttributes.decisionMaking ?? 0,
    buildUpPlay: generalAttributes.buildUpPlay ?? generalAttributes.pass ?? generalAttributes.passing ?? 0,
    leadership: generalAttributes.leadership ?? generalAttributes.decisionMaking ?? 0,
    teamwork: generalAttributes.teamwork ?? 0,
  };
}

function migratePlayersV1(legacyData: unknown): Player[] {
  if (!Array.isArray(legacyData)) {
    return [];
  }

  return legacyData.map((item) => {
    const legacy = item as LegacyPlayerRecord;

    return {
      ...legacy,
      generalAttributes: normalizeGeneralAttributes(legacy.generalAttributes),
      goalkeeperAttributes: legacy.goalkeeperAttributes
        ? {
            reflexes: legacy.goalkeeperAttributes.reflexes ?? 0,
            goalExit: legacy.goalkeeperAttributes.goalExit ?? legacy.goalkeeperAttributes.aerialControl ?? 0,
            distribution:
              legacy.goalkeeperAttributes.distribution ?? legacy.goalkeeperAttributes.ballDistribution ?? 0,
            footPlay: legacy.goalkeeperAttributes.footPlay ?? legacy.goalkeeperAttributes.communication ?? 0,
          }
        : undefined,
      strength: {
        offensiveStrength: legacy.strength.offensiveStrength ?? 0,
        defensiveStrength: legacy.strength.defensiveStrength ?? 0,
        physicalStrength: legacy.strength.physicalStrength ?? 0,
        tacticalStrength: legacy.strength.tacticalStrength ?? 0,
        outfieldStrength: legacy.strength.outfieldStrength ?? 0,
        goalkeeperStrength: legacy.strength.goalkeeperStrength ?? 0,
        overallStrength: legacy.strength.overallStrength ?? 0,
        calculatedAt: legacy.strength.calculatedAt,
      },
    } satisfies Player;
  });
}

function migratePlayersV2(legacyData: unknown): Player[] {
  if (!Array.isArray(legacyData)) {
    return [];
  }

  return legacyData.map((item) => {
    const legacy = item as LegacyPlayerRecord;

    return {
      ...legacy,
      generalAttributes: normalizeGeneralAttributes(legacy.generalAttributes),
      goalkeeperAttributes: legacy.goalkeeperAttributes
        ? {
            reflexes: legacy.goalkeeperAttributes.reflexes ?? 0,
            goalExit: legacy.goalkeeperAttributes.goalExit ?? legacy.goalkeeperAttributes.aerialControl ?? 0,
            distribution:
              legacy.goalkeeperAttributes.distribution ?? legacy.goalkeeperAttributes.ballDistribution ?? 0,
            footPlay: legacy.goalkeeperAttributes.footPlay ?? legacy.goalkeeperAttributes.communication ?? 0,
          }
        : undefined,
    } satisfies Player;
  });
}

function migratePlayersV3(legacyData: unknown): Player[] {
  if (!Array.isArray(legacyData)) {
    return [];
  }

  return legacyData.map((item) => {
    const legacy = item as LegacyPlayerRecord;

    return {
      ...legacy,
      generalAttributes: normalizeGeneralAttributes(legacy.generalAttributes),
      goalkeeperAttributes: legacy.goalkeeperAttributes
        ? {
            reflexes: legacy.goalkeeperAttributes.reflexes ?? 0,
            goalExit: legacy.goalkeeperAttributes.goalExit ?? legacy.goalkeeperAttributes.aerialControl ?? 0,
            distribution:
              legacy.goalkeeperAttributes.distribution ?? legacy.goalkeeperAttributes.ballDistribution ?? 0,
            footPlay: legacy.goalkeeperAttributes.footPlay ?? legacy.goalkeeperAttributes.communication ?? 0,
          }
        : undefined,
    } satisfies Player;
  });
}

const PLAYER_MIGRATIONS: MigrationMap<Player[]> = {
  1: migratePlayersV1,
  2: migratePlayersV2,
  3: migratePlayersV3,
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

export class LocalPlayerStorage implements PlayerStorage {
  constructor(private readonly storage: StorageLike | null = getDefaultStorage()) {}

  getAll(): Player[] {
    const rawValue = this.storage?.getItem(STORAGE_KEYS.PLAYERS) ?? null;
    const decoded = decodeVersionedPayload(rawValue, STORAGE_SCHEMA_VERSIONS.PLAYERS, [], PLAYER_MIGRATIONS);
    return Array.isArray(decoded) ? decoded : [];
  }

  getById(id: Player["id"] | string): Player | null {
    return this.getAll().find((player) => player.id === id) ?? null;
  }

  save(player: Player): void {
    const players = this.getAll();
    const hasPlayer = players.some((current) => current.id === player.id);

    if (hasPlayer) {
      throw new Error(`Player with id ${player.id} already exists.`);
    }

    this.persist([...players, player]);
  }

  update(player: Player): void {
    const players = this.getAll();
    const index = players.findIndex((current) => current.id === player.id);

    if (index < 0) {
      throw new Error(`Player with id ${player.id} was not found.`);
    }

    const nextPlayers = [...players];
    nextPlayers[index] = player;
    this.persist(nextPlayers);
  }

  remove(id: Player["id"] | string): void {
    const players = this.getAll();
    const nextPlayers = players.filter((player) => player.id !== id);

    this.persist(nextPlayers);
  }

  clear(): void {
    this.storage?.removeItem(STORAGE_KEYS.PLAYERS);
  }

  private persist(players: Player[]): void {
    if (!this.storage) {
      return;
    }

    const payload = createVersionedPayload(players, STORAGE_SCHEMA_VERSIONS.PLAYERS);
    this.storage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(payload));
  }
}
