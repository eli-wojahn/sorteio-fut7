import { describe, expect, it } from "vitest";
import {
  AvailabilityStatus,
  DominantFoot,
  LineupStatus,
  PlayerStatus,
  Position,
  type DailyLineup,
  type Player,
} from "../../../core/domain/football-domain";
import { buildSmartDrawResult, preparePlayersForDraw } from "../utils/drawPreparation";

function makePlayer(id: string, position: Position, strength = 70): Player {
  return {
    id: id as Player["id"],
    createdAt: "2026-06-10T00:00:00.000Z" as Player["createdAt"],
    updatedAt: "2026-06-10T00:00:00.000Z" as Player["updatedAt"],
    nickname: `Player ${id}`,
    age: 28,
    weight: 77,
    dominantFoot: DominantFoot.RIGHT,
    positions: { primary: position, secondary: [Position.WINGER] },
    status: PlayerStatus.ACTIVE,
    generalAttributes: {
      pass: 50,
      ballControl: 50,
      shot: 50,
      finishing: 50,
      dribbling: 50,
      marking: 50,
      recovery: 50,
      pressure: 50,
      speed: 50,
      acceleration: 50,
      physicalStrength: 50,
      stamina: 50,
      positioning: 50,
      buildUpPlay: 50,
      leadership: 50,
      teamwork: 50,
    },
    strength: {
      offensiveStrength: 50,
      defensiveStrength: 50,
      physicalStrength: 50,
      tacticalStrength: 50,
      outfieldStrength: strength,
      goalkeeperStrength: 0,
      overallStrength: strength,
      calculatedAt: "2026-06-10T00:00:00.000Z" as Player["strength"]["calculatedAt"],
    },
  };
}

function makeLineup(): DailyLineup {
  return {
    id: "lineup-1" as DailyLineup["id"],
    createdAt: "2026-06-10T00:00:00.000Z" as DailyLineup["createdAt"],
    updatedAt: "2026-06-10T00:00:00.000Z" as DailyLineup["updatedAt"],
    matchDate: "2026-06-10" as DailyLineup["matchDate"],
    title: "Pelada",
    status: LineupStatus.READY,
    entries: [
      {
        entryId: "entry-1" as DailyLineup["entries"][number]["entryId"],
        playerId: "1" as DailyLineup["entries"][number]["playerId"],
        availability: AvailabilityStatus.CONFIRMED,
        preferredPosition: Position.DEFENDER,
        confirmedPosition: Position.DEFENDER,
        lockedForDraw: true,
        note: "Joga so o primeiro tempo",
      },
      {
        entryId: "entry-2" as DailyLineup["entries"][number]["entryId"],
        playerId: "2" as DailyLineup["entries"][number]["playerId"],
        availability: AvailabilityStatus.PENDING,
        preferredPosition: Position.MIDFIELDER,
        lockedForDraw: false,
      },
    ],
  };
}

describe("drawPreparation", () => {
  it("prepares only confirmed players from saved lineup", () => {
    const players = [makePlayer("1", Position.DEFENDER, 80), makePlayer("2", Position.MIDFIELDER, 70)];
    const prepared = preparePlayersForDraw(players, makeLineup());

    expect(prepared.eligiblePlayers).toHaveLength(1);
    expect(prepared.eligiblePlayers[0].id).toBe("1");
    expect(prepared.lockedPlayerIds).toEqual(["1"]);
    expect(prepared.excludedPlayers).toHaveLength(1);
    expect(prepared.excludedPlayers[0].player.id).toBe("2");
    expect(prepared.excludedPlayers[0].reason).toBe("PENDING_CONFIRMATION");
  });

  it("returns no eligible players when there is no lineup", () => {
    const players = [makePlayer("1", Position.DEFENDER, 80)];
    const prepared = preparePlayersForDraw(players, null);

    expect(prepared.eligiblePlayers).toEqual([]);
    expect(prepared.lockedPlayerIds).toEqual([]);
    expect(prepared.excludedPlayers).toHaveLength(1);
    expect(prepared.excludedPlayers[0].reason).toBe("NO_LINEUP");
  });

  it("enriches draw result with player metadata for display", () => {
    const players = [makePlayer("1", Position.DEFENDER, 80), makePlayer("2", Position.MIDFIELDER, 75)];
    const lineup = makeLineup();
    const enriched = buildSmartDrawResult(
      players,
      {
        teamA: [{ id: "1", name: "Player 1", position: Position.DEFENDER, totalStrength: 80, selected: true }],
        teamB: [{ id: "2", name: "Player 2", position: Position.MIDFIELDER, totalStrength: 75, selected: true }],
        teamAStrength: 80,
        teamBStrength: 75,
        difference: 5,
      },
      lineup,
    );

    expect(enriched.teamAPlayers[0].dominantFoot).toBe(DominantFoot.RIGHT);
    expect(enriched.teamBPlayers[0].secondaryPositions).toContain(Position.WINGER);
    expect(enriched.teamAPlayers[0].lockedForDraw).toBe(true);
    expect(enriched.teamAPlayers[0].lineupNote).toBe("Joga so o primeiro tempo");
    expect(enriched.lineupId).toBe(lineup.id);
    expect(enriched.lineupTitle).toBe(lineup.title);
  });
});
