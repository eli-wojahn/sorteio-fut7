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
import { buildCurrentLineup, buildInitialSelections, getSelectedCount, sortPlayersForLineup } from "../utils/lineupModel";

function makePlayer(id: string, position: Position): Player {
  return {
    id: id as Player["id"],
    createdAt: "2026-06-10T00:00:00.000Z" as Player["createdAt"],
    updatedAt: "2026-06-10T00:00:00.000Z" as Player["updatedAt"],
    nickname: `Player ${id}`,
    age: 30,
    weight: 78,
    dominantFoot: DominantFoot.RIGHT,
    positions: { primary: position, secondary: [] },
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
      outfieldStrength: 50,
      goalkeeperStrength: 0,
      overallStrength: 50,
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
      },
    ],
  };
}

describe("lineupModel", () => {
  it("builds current lineup as READY when there are selected players", () => {
    const lineup = buildCurrentLineup({
      title: "Quarta",
      matchDate: "2026-06-11",
      selections: [
        {
          playerId: "1" as Player["id"],
          availability: AvailabilityStatus.CONFIRMED,
          preferredPosition: Position.DEFENDER,
          confirmedPosition: Position.DEFENDER,
          lockedForDraw: true,
        },
      ],
    });

    expect(lineup.status).toBe(LineupStatus.READY);
    expect(lineup.entries).toHaveLength(1);
  });

  it("builds draft lineup when there are no selected players", () => {
    const lineup = buildCurrentLineup({ title: "", matchDate: "2026-06-11", selections: [] });

    expect(lineup.status).toBe(LineupStatus.DRAFT);
    expect(lineup.title).toBe("Escalacao do dia");
  });

  it("builds initial selections from players and saved lineup", () => {
    const players = [makePlayer("1", Position.DEFENDER), makePlayer("2", Position.MIDFIELDER)];
    const selections = buildInitialSelections(players, makeLineup());

    expect(selections).toHaveLength(2);
    expect(selections[0].availability).toBe(AvailabilityStatus.CONFIRMED);
    expect(selections[1].availability).toBe(AvailabilityStatus.DECLINED);
  });

  it("counts only confirmed players", () => {
    const selections = [
      {
        playerId: "1" as Player["id"],
        availability: AvailabilityStatus.CONFIRMED,
        lockedForDraw: true,
      },
      {
        playerId: "2" as Player["id"],
        availability: AvailabilityStatus.PENDING,
        lockedForDraw: false,
      },
    ];

    const total = getSelectedCount(selections);

    expect(total).toBe(1);
  });

  it("sorts players by primary position order and nickname inside each position", () => {
    const players: Player[] = [
      { ...makePlayer("1", Position.DEFENDER), nickname: "Rafael" },
      { ...makePlayer("2", Position.MIDFIELDER), nickname: "Felipe" },
      { ...makePlayer("3", Position.STRIKER), nickname: "Ze" },
      { ...makePlayer("4", Position.GOALKEEPER), nickname: "Joao" },
      { ...makePlayer("5", Position.WINGER), nickname: "Yan" },
      { ...makePlayer("6", Position.DEFENDER), nickname: "Pedro" },
      { ...makePlayer("7", Position.CENTER_FORWARD), nickname: "Bruno" },
      { ...makePlayer("8", Position.GOALKEEPER), nickname: "Carlos" },
      { ...makePlayer("9", Position.MIDFIELDER), nickname: "Bruno" },
    ];

    const sorted = sortPlayersForLineup(players);

    expect(sorted.map((player) => player.nickname)).toEqual([
      "Carlos",
      "Joao",
      "Pedro",
      "Rafael",
      "Bruno",
      "Felipe",
      "Yan",
      "Ze",
      "Bruno",
    ]);
    expect(sorted.map((player) => player.positions.primary)).toEqual([
      Position.GOALKEEPER,
      Position.GOALKEEPER,
      Position.DEFENDER,
      Position.DEFENDER,
      Position.MIDFIELDER,
      Position.MIDFIELDER,
      Position.WINGER,
      Position.STRIKER,
      Position.CENTER_FORWARD,
    ]);
  });

  it("uses only primary position for sorting", () => {
    const strikerWithGoalkeeperSecondary: Player = {
      ...makePlayer("10", Position.STRIKER),
      nickname: "Adriano",
      positions: {
        primary: Position.STRIKER,
        secondary: [Position.GOALKEEPER],
      },
    };
    const goalkeeper: Player = {
      ...makePlayer("11", Position.GOALKEEPER),
      nickname: "Bento",
    };

    const sorted = sortPlayersForLineup([strikerWithGoalkeeperSecondary, goalkeeper]);

    expect(sorted[0].id).toBe(goalkeeper.id);
    expect(sorted[1].id).toBe(strikerWithGoalkeeperSecondary.id);
  });
});
