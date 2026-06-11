import type { DrawResult, Player, TeamPair } from "../../../domain/draw";
import { drawBalancedTeams } from "../../../domain/draw";
import { Position } from "../../../core/domain/football-domain";

interface LockedAwareDrawInput {
  readonly eligiblePlayers: readonly Player[];
  readonly lockedPlayerIds: readonly string[];
}

function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getTeamStrength(team: readonly Player[]): number {
  return roundToTwo(team.reduce((sum, player) => sum + player.totalStrength, 0));
}

function getStrengthDifference(teamA: readonly Player[], teamB: readonly Player[]): number {
  return roundToTwo(Math.abs(getTeamStrength(teamA) - getTeamStrength(teamB)));
}

function countGoalkeepers(team: readonly Player[]): number {
  return team.filter((player) => player.position === Position.GOALKEEPER).length;
}

function countByPosition(team: readonly Player[]): Record<Position, number> {
  const counts = {
    [Position.GOALKEEPER]: 0,
    [Position.DEFENDER]: 0,
    [Position.MIDFIELDER]: 0,
    [Position.WINGER]: 0,
    [Position.STRIKER]: 0,
    [Position.CENTER_FORWARD]: 0,
  } satisfies Record<Position, number>;

  for (const player of team) {
    counts[player.position] += 1;
  }

  return counts;
}

function getPositionImbalance(teamA: readonly Player[], teamB: readonly Player[]): number {
  const countA = countByPosition(teamA);
  const countB = countByPosition(teamB);

  return (Object.keys(countA) as Position[]).reduce((sum, position) => {
    return sum + Math.abs(countA[position] - countB[position]);
  }, 0);
}

function getCenterForwardImbalance(teamA: readonly Player[], teamB: readonly Player[]): number {
  return Math.abs(countByPosition(teamA)[Position.CENTER_FORWARD] - countByPosition(teamB)[Position.CENTER_FORWARD]);
}

function buildDrawResult(teams: TeamPair): DrawResult {
  return {
    teamA: [...teams.teamA],
    teamB: [...teams.teamB],
    teamAStrength: getTeamStrength(teams.teamA),
    teamBStrength: getTeamStrength(teams.teamB),
    difference: getStrengthDifference(teams.teamA, teams.teamB),
  };
}

function scoreCandidate(teamA: readonly Player[], teamB: readonly Player[]): number {
  const positionPenalty = getPositionImbalance(teamA, teamB) * 8;
  const centerForwardPenalty = getCenterForwardImbalance(teamA, teamB) * 8;
  const strengthPenalty = getStrengthDifference(teamA, teamB);
  const sizePenalty = Math.abs(teamA.length - teamB.length) * 3;
  const goalkeeperPenalty = Math.abs(countGoalkeepers(teamA) - countGoalkeepers(teamB)) * 12;

  return positionPenalty + centerForwardPenalty + strengthPenalty + sizePenalty + goalkeeperPenalty;
}

function assignLockedPlayers(lockedPlayers: readonly Player[]): TeamPair {
  const teamA: Player[] = [];
  const teamB: Player[] = [];

  const sorted = [...lockedPlayers].sort((left, right) => right.totalStrength - left.totalStrength);

  for (const player of sorted) {
    const withA = scoreCandidate([...teamA, player], teamB);
    const withB = scoreCandidate(teamA, [...teamB, player]);

    if (withA < withB) {
      teamA.push(player);
      continue;
    }

    if (withB < withA) {
      teamB.push(player);
      continue;
    }

    if (getTeamStrength(teamA) <= getTeamStrength(teamB)) {
      teamA.push(player);
    } else {
      teamB.push(player);
    }
  }

  return { teamA, teamB };
}

function mergeTeams(base: TeamPair, remaining: TeamPair): TeamPair {
  const optionOne: TeamPair = {
    teamA: [...base.teamA, ...remaining.teamA],
    teamB: [...base.teamB, ...remaining.teamB],
  };

  const optionTwo: TeamPair = {
    teamA: [...base.teamA, ...remaining.teamB],
    teamB: [...base.teamB, ...remaining.teamA],
  };

  return scoreCandidate(optionOne.teamA, optionOne.teamB) <= scoreCandidate(optionTwo.teamA, optionTwo.teamB)
    ? optionOne
    : optionTwo;
}

export function drawBalancedTeamsRespectingLocks(input: LockedAwareDrawInput): DrawResult {
  const lockedIds = new Set(input.lockedPlayerIds);
  const lockedPlayers = input.eligiblePlayers.filter((player) => lockedIds.has(player.id));
  const unlockedPlayers = input.eligiblePlayers.filter((player) => !lockedIds.has(player.id));

  const baseTeams = assignLockedPlayers(lockedPlayers);

  if (unlockedPlayers.length === 0) {
    return buildDrawResult(baseTeams);
  }

  const unlockedDraw = drawBalancedTeams(unlockedPlayers);
  const merged = mergeTeams(baseTeams, {
    teamA: unlockedDraw.teamA,
    teamB: unlockedDraw.teamB,
  });

  return buildDrawResult(merged);
}
