"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DailyLineup, Player } from "../../../core/domain/football-domain";
import { LocalDrawStorage, LocalLineupStorage, LocalPlayerStorage } from "../../../storage";
import { drawBalancedTeamsRespectingLocks } from "../utils/lockedAwareDraw";
import {
  buildSmartDrawResult,
  preparePlayersForDraw,
  type PreparedDrawContext,
  type SmartDrawResult,
} from "../utils/drawPreparation";

interface UseSmartDrawResult {
  readonly players: Player[];
  readonly isReady: boolean;
  readonly canDraw: boolean;
  readonly confirmedCount: number;
  readonly preparation: PreparedDrawContext;
  readonly lastDraw: SmartDrawResult | null;
  readonly runDraw: () => SmartDrawResult | null;
  readonly clearDraw: () => void;
}

export function useSmartDraw(): UseSmartDrawResult {
  const playerStorageRef = useRef(new LocalPlayerStorage());
  const lineupStorageRef = useRef(new LocalLineupStorage());
  const drawStorageRef = useRef(new LocalDrawStorage());
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentLineup, setCurrentLineup] = useState<DailyLineup | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [lastDraw, setLastDraw] = useState<SmartDrawResult | null>(null);

  const reload = useCallback(() => {
    const nextPlayers = playerStorageRef.current.getAll();
    const nextLineup = lineupStorageRef.current.getCurrentLineup();
    const persistedDraw = drawStorageRef.current.getLastDraw();
    const isPersistedDrawValid = Boolean(nextLineup && persistedDraw?.lineupId === nextLineup.id);

    setPlayers(nextPlayers);
    setCurrentLineup(nextLineup);
    setLastDraw(isPersistedDrawValid ? persistedDraw : null);

    if (persistedDraw && !isPersistedDrawValid) {
      drawStorageRef.current.clearLastDraw();
    }

    setIsReady(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const runDraw = useCallback(() => {
    const allPlayers = playerStorageRef.current.getAll();
    const nextLineup = lineupStorageRef.current.getCurrentLineup();
    setCurrentLineup(nextLineup);
    const prepared = preparePlayersForDraw(allPlayers, nextLineup);

    if (prepared.eligiblePlayers.length < 2) {
      setLastDraw(null);
      return null;
    }

    const draw = drawBalancedTeamsRespectingLocks({
      eligiblePlayers: prepared.eligiblePlayers,
      lockedPlayerIds: prepared.lockedPlayerIds,
    });
    const enriched = buildSmartDrawResult(allPlayers, draw, nextLineup);
    drawStorageRef.current.saveLastDraw(enriched);
    setLastDraw(enriched);
    return enriched;
  }, []);

  const clearDraw = useCallback(() => {
    drawStorageRef.current.clearLastDraw();
    setLastDraw(null);
  }, []);

  const preparation = useMemo(() => preparePlayersForDraw(players, currentLineup), [players, currentLineup]);
  const confirmedCount = preparation.eligiblePlayers.length;

  return {
    players,
    isReady,
    canDraw: confirmedCount >= 2,
    confirmedCount,
    preparation,
    lastDraw,
    runDraw,
    clearDraw,
  };
}
