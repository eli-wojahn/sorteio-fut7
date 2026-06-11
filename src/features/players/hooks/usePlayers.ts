"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DominantFoot,
  Player,
  PlayerStatus,
  Position,
} from "../../../core/domain/football-domain";
import { LocalPlayerStorage } from "../../../storage";
import type { PlayerFormValues } from "../schemas/playerFormSchema";
import { computePlayerStrength } from "../playerStrength";

interface UsePlayersResult {
  readonly players: Player[];
  readonly isReady: boolean;
  readonly getPlayerById: (id: string) => Player | null;
  readonly createPlayer: (values: PlayerFormValues) => Player;
  readonly updatePlayer: (id: string, values: PlayerFormValues) => Player;
  readonly deletePlayer: (id: string) => void;
  readonly reload: () => void;
}

const baseGoalkeeperAttributes = {
  reflexes: 0,
  goalExit: 0,
  distribution: 0,
  footPlay: 0,
} as const;

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `player-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function toIsoDate(): string {
  return new Date().toISOString();
}

function buildPlayer(values: PlayerFormValues, existing?: Player): Player {
  const createdAt = existing?.createdAt ?? toIsoDate();
  const updatedAt = toIsoDate();
  const primaryPosition = values.primaryPosition;
  const secondaryPositions = values.secondaryPositions.filter((position) => position !== primaryPosition);
  const goalkeeperAttributes =
    primaryPosition === Position.GOALKEEPER
      ? values.goalkeeperAttributes
      : undefined;
  const generalAttributes = values.generalAttributes;
  const strength = computePlayerStrength({
    primaryPosition,
    totalPositions: 1 + secondaryPositions.length,
    generalAttributes,
    goalkeeperAttributes,
  });

  return {
    id: (existing?.id ?? generateId()) as Player["id"],
    createdAt: createdAt as Player["createdAt"],
    updatedAt: updatedAt as Player["updatedAt"],
    nickname: values.nickname,
    age: values.age,
    weight: values.weight,
    dominantFoot: values.dominantFoot as DominantFoot,
    positions: {
      primary: primaryPosition as Position,
      secondary: secondaryPositions as Position[],
    },
    status: existing?.status ?? PlayerStatus.ACTIVE,
    generalAttributes,
    goalkeeperAttributes,
    strength: {
      ...strength,
      calculatedAt: updatedAt as Player["strength"]["calculatedAt"],
    },
    fullName: existing?.fullName,
  };
}

export function toPlayerFormValues(player: Player): PlayerFormValues {
  return {
    nickname: player.nickname,
    age: player.age,
    weight: player.weight,
    dominantFoot: player.dominantFoot,
    primaryPosition: player.positions.primary,
    secondaryPositions: [...player.positions.secondary],
    generalAttributes: player.generalAttributes,
    goalkeeperAttributes: player.goalkeeperAttributes ?? baseGoalkeeperAttributes,
  };
}

export function usePlayers(): UsePlayersResult {
  const storageRef = useRef(new LocalPlayerStorage());
  const [players, setPlayers] = useState<Player[]>([]);
  const [isReady, setIsReady] = useState(false);

  const reload = useCallback(() => {
    setPlayers(storageRef.current.getAll());
    setIsReady(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const getPlayerById = useCallback((id: string) => storageRef.current.getById(id), []);

  const createPlayer = useCallback(
    (values: PlayerFormValues) => {
      const player = buildPlayer(values);
      storageRef.current.save(player);
      reload();
      return player;
    },
    [reload],
  );

  const updateExistingPlayer = useCallback(
    (id: string, values: PlayerFormValues) => {
      const existing = storageRef.current.getById(id);

      if (!existing) {
        throw new Error("Jogador nao encontrado.");
      }

      const player = buildPlayer(values, existing);
      storageRef.current.update(player);
      reload();
      return player;
    },
    [reload],
  );

  const deletePlayer = useCallback(
    (id: string) => {
      storageRef.current.remove(id);
      reload();
    },
    [reload],
  );

  return {
    players,
    isReady,
    getPlayerById,
    createPlayer,
    updatePlayer: updateExistingPlayer,
    deletePlayer,
    reload,
  };
}
