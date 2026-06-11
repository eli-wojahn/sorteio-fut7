import {
  AvailabilityStatus,
  type DailyLineup,
  type EntityId,
  type LineupId,
  LineupStatus,
  type MatchDate,
  type Player,
  Position,
} from "../../../core/domain/football-domain";
import { sortByPositionHierarchy } from "../../../core/domain/sortByPositionHierarchy";

export interface LineupSelection {
  readonly playerId: Player["id"];
  readonly availability: AvailabilityStatus;
  readonly preferredPosition?: Position;
  readonly confirmedPosition?: Position;
  readonly lockedForDraw: boolean;
  readonly note?: string;
}

export interface BuildLineupInput {
  readonly title: string;
  readonly matchDate: string;
  readonly selections: ReadonlyArray<LineupSelection>;
  readonly previous?: DailyLineup | null;
}

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function toIsoDate(): string {
  return new Date().toISOString();
}

function normalizeTitle(title: string): string {
  return title.trim() || "Escalacao do dia";
}

export function buildCurrentLineup({ title, matchDate, selections, previous = null }: BuildLineupInput): DailyLineup {
  const now = toIsoDate();

  return {
    id: (previous?.id ?? createId("lineup")) as LineupId,
    createdAt: (previous?.createdAt ?? now) as DailyLineup["createdAt"],
    updatedAt: now as DailyLineup["updatedAt"],
    matchDate: matchDate as MatchDate,
    title: normalizeTitle(title),
    status: selections.length > 0 ? LineupStatus.READY : LineupStatus.DRAFT,
    entries: selections.map((selection, index) => ({
      entryId:
        previous?.entries.find((entry) => entry.playerId === selection.playerId)?.entryId ??
        (`entry-${index}-${createId("player")}` as EntityId),
      playerId: selection.playerId,
      availability: selection.availability,
      preferredPosition: selection.preferredPosition,
      confirmedPosition: selection.confirmedPosition,
      lockedForDraw: selection.lockedForDraw,
      note: selection.note,
    })),
  };
}

export function buildInitialSelections(players: readonly Player[], lineup: DailyLineup | null): LineupSelection[] {
  return players
    .map((player) => {
      const entry = lineup?.entries.find((current) => current.playerId === player.id);

      return {
        playerId: player.id,
        availability: entry?.availability ?? AvailabilityStatus.DECLINED,
        preferredPosition: entry?.preferredPosition ?? player.positions.primary,
        confirmedPosition: entry?.confirmedPosition,
        lockedForDraw: entry?.lockedForDraw ?? false,
        note: entry?.note,
      } satisfies LineupSelection;
    })
    .sort((left, right) => left.playerId.localeCompare(right.playerId));
}

export function sortPlayersForLineup(players: readonly Player[]): Player[] {
  return sortByPositionHierarchy(players, (player) => player.positions.primary, (player) => player.nickname);
}

export function getSelectedCount(selections: readonly LineupSelection[]): number {
  return selections.filter((selection) => selection.availability === AvailabilityStatus.CONFIRMED).length;
}
