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

function hasAvoidableGoalkeeperStack(teamA: readonly Player[], teamB: readonly Player[]): boolean {
  const totalGoalkeepers = countGoalkeepers(teamA) + countGoalkeepers(teamB);

  if (totalGoalkeepers !== 2) {
    return false;
  }

  return countGoalkeepers(teamA) === 2 || countGoalkeepers(teamB) === 2;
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
  const avoidableGoalkeeperStackPenalty = hasAvoidableGoalkeeperStack(teamA, teamB) ? 10_000 : 0;

  return (
    positionPenalty +
    centerForwardPenalty +
    strengthPenalty +
    sizePenalty +
    goalkeeperPenalty +
    avoidableGoalkeeperStackPenalty
  );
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

function rebalanceByTeamSize(initial: TeamPair): TeamPair {
  let current: TeamPair = {
    teamA: [...initial.teamA],
    teamB: [...initial.teamB],
  };

  const totalPlayers = current.teamA.length + current.teamB.length;
  const allowedDifference = totalPlayers % 2 === 0 ? 0 : 1;

  while (Math.abs(current.teamA.length - current.teamB.length) > allowedDifference) {
    const moveFromTeamA = current.teamA.length > current.teamB.length;
    const largerTeam = moveFromTeamA ? current.teamA : current.teamB;
    const smallerTeam = moveFromTeamA ? current.teamB : current.teamA;

    let bestIndex = -1;
    let bestScore = Number.POSITIVE_INFINITY;

    for (let index = 0; index < largerTeam.length; index += 1) {
      const movingPlayer = largerTeam[index];
      const nextLarger = largerTeam.filter((_, currentIndex) => currentIndex !== index);
      const nextSmaller = [...smallerTeam, movingPlayer];

      const candidateTeamA = moveFromTeamA ? nextLarger : nextSmaller;
      const candidateTeamB = moveFromTeamA ? nextSmaller : nextLarger;
      const candidateScore = scoreCandidate(candidateTeamA, candidateTeamB);

      if (candidateScore < bestScore) {
        bestScore = candidateScore;
        bestIndex = index;
      }
    }

    if (bestIndex < 0) {
      break;
    }

    const movingPlayer = largerTeam[bestIndex];
    const nextLarger = largerTeam.filter((_, currentIndex) => currentIndex !== bestIndex);
    const nextSmaller = [...smallerTeam, movingPlayer];

    current = moveFromTeamA
      ? { teamA: nextLarger, teamB: nextSmaller }
      : { teamA: nextSmaller, teamB: nextLarger };
  }

  return current;
}

export function drawBalancedTeamsRespectingLocks(input: LockedAwareDrawInput): DrawResult {
  const lockedIds = new Set(input.lockedPlayerIds);
  const lockedPlayers = input.eligiblePlayers.filter((player) => lockedIds.has(player.id));
  const unlockedPlayers = input.eligiblePlayers.filter((player) => !lockedIds.has(player.id));

  const baseTeams = assignLockedPlayers(lockedPlayers);

  if (unlockedPlayers.length === 0) {
    return buildDrawResult(rebalanceByTeamSize(baseTeams));
  }

  const unlockedDraw = drawBalancedTeams(unlockedPlayers);
  const merged = mergeTeams(baseTeams, {
    teamA: unlockedDraw.teamA,
    teamB: unlockedDraw.teamB,
  });

  return buildDrawResult(rebalanceByTeamSize(merged));
}
