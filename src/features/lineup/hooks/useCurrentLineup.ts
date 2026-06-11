"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AvailabilityStatus, type DailyLineup, type Player } from "../../../core/domain/football-domain";
import { LocalLineupStorage, LocalPlayerStorage } from "../../../storage";
import { buildCurrentLineup, buildInitialSelections, getSelectedCount, type LineupSelection } from "../utils/lineupModel";

interface UseCurrentLineupResult {
  readonly players: Player[];
  readonly currentLineup: DailyLineup | null;
  readonly selections: LineupSelection[];
  readonly isReady: boolean;
  readonly selectedCount: number;
  readonly updateSelection: (playerId: string, patch: Partial<LineupSelection>) => void;
  readonly saveLineup: (title: string, matchDate: string) => DailyLineup;
  readonly clearLineup: () => void;
}

export function useCurrentLineup(): UseCurrentLineupResult {
  const playerStorageRef = useRef(new LocalPlayerStorage());
  const lineupStorageRef = useRef(new LocalLineupStorage());
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentLineup, setCurrentLineup] = useState<DailyLineup | null>(null);
  const [selections, setSelections] = useState<LineupSelection[]>([]);
  const [isReady, setIsReady] = useState(false);

  const reload = useCallback(() => {
    const nextPlayers = playerStorageRef.current.getAll();
    const nextLineup = lineupStorageRef.current.getCurrentLineup();

    setPlayers(nextPlayers);
    setCurrentLineup(nextLineup);
    setSelections(buildInitialSelections(nextPlayers, nextLineup));
    setIsReady(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const updateSelection = useCallback((playerId: string, patch: Partial<LineupSelection>) => {
    setSelections((current) =>
      current.map((selection) => {
        if (selection.playerId !== playerId) {
          return selection;
        }

        const nextAvailability = patch.availability ?? selection.availability;
        const preferredPosition = patch.preferredPosition ?? selection.preferredPosition;
        const confirmedPosition = nextAvailability === AvailabilityStatus.CONFIRMED ? patch.confirmedPosition ?? selection.confirmedPosition : undefined;

        return {
          ...selection,
          ...patch,
          availability: nextAvailability,
          preferredPosition,
          confirmedPosition,
          lockedForDraw: patch.lockedForDraw ?? selection.lockedForDraw,
        } satisfies LineupSelection;
      }),
    );
  }, []);

  const saveLineup = useCallback(
    (title: string, matchDate: string) => {
      const selectedEntries = selections.filter((selection) => selection.availability !== AvailabilityStatus.DECLINED);
      const lineup = buildCurrentLineup({
        title,
        matchDate,
        selections: selectedEntries,
        previous: currentLineup,
      });

      lineupStorageRef.current.saveCurrentLineup(lineup);
      setCurrentLineup(lineup);
      reload();
      return lineup;
    },
    [currentLineup, reload, selections],
  );

  const clearLineup = useCallback(() => {
    lineupStorageRef.current.clearCurrentLineup();
    reload();
  }, [reload]);

  return {
    players,
    currentLineup,
    selections,
    isReady,
    selectedCount: getSelectedCount(selections),
    updateSelection,
    saveLineup,
    clearLineup,
  };
}
