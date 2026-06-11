import { Position } from "../../core/domain/football-domain";
import type { Player, TeamPair } from "./types";

export function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function assertValidPlayer(player: Player): void {
  if (!Number.isFinite(player.totalStrength) || player.totalStrength < 0 || player.totalStrength > 100) {
    throw new RangeError(`Player ${player.id} has invalid totalStrength. Expected value between 0 and 100.`);
  }
}

export function getTeamStrength(team: readonly Player[]): number {
  return roundToTwo(team.reduce((sum, player) => sum + player.totalStrength, 0));
}

export function getStrengthDifference(teamA: readonly Player[], teamB: readonly Player[]): number {
  return roundToTwo(Math.abs(getTeamStrength(teamA) - getTeamStrength(teamB)));
}

export function countGoalkeepers(team: readonly Player[]): number {
  return team.filter((player) => player.position === Position.GOALKEEPER).length;
}

export function countByPosition(team: readonly Player[]): Record<Position, number> {
  const counts = {
    [Position.GOALKEEPER]: 0,
    [Position.DEFENDER]: 0,
    [Position.WINGER]: 0,
    [Position.MIDFIELDER]: 0,
    [Position.STRIKER]: 0,
    [Position.CENTER_FORWARD]: 0,
  } satisfies Record<Position, number>;

  for (const player of team) {
    counts[player.position] += 1;
  }

  return counts;
}

function getPositionImbalancePenalty(teams: TeamPair): number {
  const countA = countByPosition(teams.teamA);
  const countB = countByPosition(teams.teamB);

  return (Object.keys(countA) as Position[]).reduce((acc, position) => {
    return acc + Math.abs(countA[position] - countB[position]);
  }, 0);
}

function getIntraTeamConcentrationPenalty(team: readonly Player[]): number {
  if (team.length === 0) {
    return 0;
  }

  const counts = countByPosition(team);
  const maxSamePosition = Math.max(...Object.values(counts));
  const concentrationRatio = maxSamePosition / team.length;

  if (concentrationRatio <= 0.5) {
    return 0;
  }

  return (concentrationRatio - 0.5) * 10;
}

export function evaluateTeams(teams: TeamPair): number {
  const strengthPenalty = getStrengthDifference(teams.teamA, teams.teamB);
  const goalkeeperPenalty = Math.abs(countGoalkeepers(teams.teamA) - countGoalkeepers(teams.teamB)) * 5;
  const positionImbalancePenalty = getPositionImbalancePenalty(teams) * 2;
  const concentrationPenalty =
    (getIntraTeamConcentrationPenalty(teams.teamA) + getIntraTeamConcentrationPenalty(teams.teamB)) * 5;

  return roundToTwo(strengthPenalty + goalkeeperPenalty + positionImbalancePenalty + concentrationPenalty);
}
