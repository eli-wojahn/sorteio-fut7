import { Position } from "../../core/domain/football-domain";
import type { DrawResult, Player, TeamPair } from "./types";
import {
  assertValidPlayer,
  getStrengthDifference,
  getTeamStrength,
  roundToTwo,
} from "./utils";

function sortByStrengthDesc(players: readonly Player[]): Player[] {
  return [...players].sort((a, b) => b.totalStrength - a.totalStrength);
}

const positionDistributionOrder: readonly Position[] = [
  Position.GOALKEEPER,
  Position.DEFENDER,
  Position.MIDFIELDER,
  Position.WINGER,
  Position.STRIKER,
  Position.CENTER_FORWARD,
];

function countPosition(team: readonly Player[], position: Position): number {
  return team.filter((player) => player.position === position).length;
}

function scoreCandidate(
  teams: TeamPair,
  position: Position,
  preferredTeam: "A" | "B",
  playerStrength: number,
): number {
  const targetTeam = preferredTeam === "A" ? teams.teamA : teams.teamB;
  const otherTeam = preferredTeam === "A" ? teams.teamB : teams.teamA;

  const positionPenalty = Math.abs(countPosition(targetTeam, position) + 1 - countPosition(otherTeam, position)) * 10;
  const sizePenalty = Math.abs(targetTeam.length + 1 - otherTeam.length) * 3;
  const currentTargetStrength = getTeamStrength(targetTeam);
  const currentOtherStrength = getTeamStrength(otherTeam);
  const strengthPenalty = Math.abs(currentTargetStrength + playerStrength - currentOtherStrength);

  return positionPenalty + sizePenalty + strengthPenalty;
}

function pickTeamForPlayer(teams: TeamPair, position: Position, playerStrength: number): "A" | "B" {
  const toA = scoreCandidate(teams, position, "A", playerStrength);
  const toB = scoreCandidate(teams, position, "B", playerStrength);

  if (toA < toB) {
    return "A";
  }

  if (toB < toA) {
    return "B";
  }

  if (getTeamStrength(teams.teamA) <= getTeamStrength(teams.teamB)) {
    return "A";
  }

  return "B";
}

function distributeByPosition(initial: TeamPair, players: readonly Player[], position: Position): TeamPair {
  const teamA = [...initial.teamA];
  const teamB = [...initial.teamB];
  const sorted = sortByStrengthDesc(players);

  if (position === Position.GOALKEEPER && sorted.length === 2) {
    return {
      teamA: [...teamA, sorted[0]],
      teamB: [...teamB, sorted[1]],
    };
  }

  for (const player of sorted) {
    const nextTeams: TeamPair = { teamA, teamB };
    const preferredTeam = pickTeamForPlayer(nextTeams, position, player.totalStrength);

    if (preferredTeam === "A") {
      teamA.push(player);
      continue;
    }

    teamB.push(player);
  }

  return { teamA, teamB };
}

function canSwapKeepingPositionBalance(playerA: Player, playerB: Player): boolean {
  return playerA.position === playerB.position;
}

function tryImproveBySwap(teams: TeamPair): TeamPair {
  let bestTeams: TeamPair = { teamA: [...teams.teamA], teamB: [...teams.teamB] };
  let bestDifference = getStrengthDifference(bestTeams.teamA, bestTeams.teamB);

  for (let i = 0; i < teams.teamA.length; i += 1) {
    for (let j = 0; j < teams.teamB.length; j += 1) {
      const nextTeamA = [...teams.teamA];
      const nextTeamB = [...teams.teamB];

      const playerA = nextTeamA[i];
      const playerB = nextTeamB[j];

      if (!canSwapKeepingPositionBalance(playerA, playerB)) {
        continue;
      }

      nextTeamA[i] = playerB;
      nextTeamB[j] = playerA;

      const candidate: TeamPair = { teamA: nextTeamA, teamB: nextTeamB };
      const candidateDifference = getStrengthDifference(candidate.teamA, candidate.teamB);

      if (candidateDifference < bestDifference) {
        bestDifference = candidateDifference;
        bestTeams = candidate;
      }
    }
  }

  return bestTeams;
}

function optimizeTeams(initialTeams: TeamPair): TeamPair {
  let current = { teamA: [...initialTeams.teamA], teamB: [...initialTeams.teamB] };

  for (let iteration = 0; iteration < 50; iteration += 1) {
    const improved = tryImproveBySwap(current);

    if (getStrengthDifference(improved.teamA, improved.teamB) >= getStrengthDifference(current.teamA, current.teamB)) {
      break;
    }

    current = improved;
  }

  return current;
}

export function drawBalancedTeams(players: readonly Player[]): DrawResult {
  // Step 1: consider only selected players and validate strength input.
  const selectedPlayers = players.filter((player) => player.selected);
  selectedPlayers.forEach(assertValidPlayer);

  // Step 2: distribute players by position order (goalkeepers first).
  const groupedByPosition = new Map<Position, Player[]>();

  for (const position of positionDistributionOrder) {
    groupedByPosition.set(position, []);
  }

  for (const player of selectedPlayers) {
    groupedByPosition.get(player.position)?.push(player);
  }

  let distributedTeams: TeamPair = { teamA: [], teamB: [] };

  for (const position of positionDistributionOrder) {
    const currentGroup = groupedByPosition.get(position) ?? [];
    distributedTeams = distributeByPosition(distributedTeams, currentGroup, position);
  }

  // Step 3: optimize team strength without breaking position distribution.
  const initialTeams = distributedTeams;
  const optimized = optimizeTeams(initialTeams);

  const teamAStrength = roundToTwo(getTeamStrength(optimized.teamA));
  const teamBStrength = roundToTwo(getTeamStrength(optimized.teamB));

  return {
    teamA: optimized.teamA,
    teamB: optimized.teamB,
    teamAStrength,
    teamBStrength,
    difference: getStrengthDifference(optimized.teamA, optimized.teamB),
  };
}
