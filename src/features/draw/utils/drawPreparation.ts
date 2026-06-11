import { AvailabilityStatus, type DailyLineup, type Player as DomainPlayer, type Position } from "../../../core/domain/football-domain";
import type { DrawResult as DomainDrawResult, Player as DrawPlayer } from "../../../domain/draw";

export type ExclusionReason = "NO_LINEUP" | "NOT_IN_LINEUP" | "PENDING_CONFIRMATION" | "DECLINED";

export interface ExcludedPlayer {
  readonly player: DrawPlayer;
  readonly reason: ExclusionReason;
}

export interface PreparedDrawContext {
  readonly eligiblePlayers: DrawPlayer[];
  readonly excludedPlayers: ExcludedPlayer[];
  readonly lockedPlayerIds: string[];
}

export interface TeamDisplayPlayer extends DrawPlayer {
  readonly dominantFoot: DomainPlayer["dominantFoot"];
  readonly secondaryPositions: readonly Position[];
  readonly lockedForDraw: boolean;
  readonly lineupNote?: string;
}

export interface SmartDrawResult {
  readonly result: DomainDrawResult;
  readonly lineupId?: DailyLineup["id"];
  readonly lineupTitle?: string;
  readonly matchDate?: DailyLineup["matchDate"];
  readonly teamAPlayers: TeamDisplayPlayer[];
  readonly teamBPlayers: TeamDisplayPlayer[];
}

function resolveDrawPosition(player: DomainPlayer, lineup: DailyLineup): Position {
  const entry = lineup.entries.find((current) => current.playerId === player.id);

  return entry?.confirmedPosition ?? entry?.preferredPosition ?? player.positions.primary;
}

function toDrawPlayer(player: DomainPlayer, lineup?: DailyLineup | null): DrawPlayer {
  return {
    id: player.id,
    name: player.nickname,
    position: lineup ? resolveDrawPosition(player, lineup) : player.positions.primary,
    totalStrength: player.strength.overallStrength,
    selected: true,
  };
}

export function preparePlayersForDraw(players: readonly DomainPlayer[], lineup: DailyLineup | null): PreparedDrawContext {
  if (!lineup) {
    return {
      eligiblePlayers: [],
      excludedPlayers: players.map((player) => ({
        player: toDrawPlayer(player, null),
        reason: "NO_LINEUP",
      })),
      lockedPlayerIds: [],
    };
  }

  const confirmedIds = new Set(
    lineup.entries
      .filter((entry) => entry.availability === AvailabilityStatus.CONFIRMED)
      .map((entry) => entry.playerId),
  );

  const lockedPlayerIds = lineup.entries
    .filter((entry) => entry.availability === AvailabilityStatus.CONFIRMED && entry.lockedForDraw)
    .map((entry) => entry.playerId);

  const entryByPlayerId = new Map(lineup.entries.map((entry) => [entry.playerId, entry]));

  const eligiblePlayers = players
    .filter((player) => confirmedIds.has(player.id))
    .map<DrawPlayer>((player) => toDrawPlayer(player, lineup));

  const excludedPlayers = players
    .filter((player) => !confirmedIds.has(player.id))
    .map((player) => {
      const entry = entryByPlayerId.get(player.id);

      let reason: ExclusionReason;

      if (!entry) {
        reason = "NOT_IN_LINEUP";
      } else if (entry.availability === AvailabilityStatus.DECLINED) {
        reason = "DECLINED";
      } else {
        reason = "PENDING_CONFIRMATION";
      }

      return {
        player: toDrawPlayer(player, lineup),
        reason,
      } satisfies ExcludedPlayer;
    });

  return {
    eligiblePlayers,
    excludedPlayers,
    lockedPlayerIds,
  };
}

export function buildSmartDrawResult(
  players: readonly DomainPlayer[],
  drawResult: DomainDrawResult,
  lineup?: DailyLineup | null,
): SmartDrawResult {
  const playerMap = new Map(players.map((player) => [player.id, player]));
  const lineupEntryMap = new Map((lineup?.entries ?? []).map((entry) => [entry.playerId, entry]));

  const enrichTeam = (team: readonly DrawPlayer[]): TeamDisplayPlayer[] =>
    team.map((player) => {
      const source = playerMap.get(player.id);
      const lineupEntry = lineupEntryMap.get(player.id);

      return {
        ...player,
        dominantFoot: source?.dominantFoot ?? "RIGHT",
        secondaryPositions: source?.positions.secondary ?? [],
        lockedForDraw: lineupEntry?.lockedForDraw ?? false,
        lineupNote: lineupEntry?.note,
      };
    });

  return {
    result: drawResult,
    lineupId: lineup?.id,
    lineupTitle: lineup?.title,
    matchDate: lineup?.matchDate,
    teamAPlayers: enrichTeam(drawResult.teamA),
    teamBPlayers: enrichTeam(drawResult.teamB),
  };
}
