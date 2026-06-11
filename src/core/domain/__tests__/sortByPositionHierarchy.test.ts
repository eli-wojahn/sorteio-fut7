import { describe, expect, it } from "vitest";
import { Position } from "../football-domain";
import { sortByPositionHierarchy } from "../sortByPositionHierarchy";

interface DisplayPlayer {
  readonly id: string;
  readonly name: string;
  readonly primaryPosition: Position;
  readonly secondaryPositions: readonly Position[];
}

describe("sortByPositionHierarchy", () => {
  it("sorts by required position hierarchy and alphabetically inside each position", () => {
    const players: DisplayPlayer[] = [
      { id: "1", name: "Rafael", primaryPosition: Position.DEFENDER, secondaryPositions: [] },
      { id: "2", name: "Felipe", primaryPosition: Position.MIDFIELDER, secondaryPositions: [] },
      { id: "3", name: "Ze", primaryPosition: Position.STRIKER, secondaryPositions: [] },
      { id: "4", name: "Joao", primaryPosition: Position.GOALKEEPER, secondaryPositions: [] },
      { id: "5", name: "Yan", primaryPosition: Position.WINGER, secondaryPositions: [] },
      { id: "6", name: "Pedro", primaryPosition: Position.DEFENDER, secondaryPositions: [] },
      { id: "7", name: "Bruno", primaryPosition: Position.CENTER_FORWARD, secondaryPositions: [] },
      { id: "8", name: "Carlos", primaryPosition: Position.GOALKEEPER, secondaryPositions: [] },
      { id: "9", name: "Bruno", primaryPosition: Position.MIDFIELDER, secondaryPositions: [] },
    ];

    const sorted = sortByPositionHierarchy(players, (player) => player.primaryPosition, (player) => player.name);

    expect(sorted.map((player) => player.name)).toEqual([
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
    expect(sorted.map((player) => player.primaryPosition)).toEqual([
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

  it("uses only primary position provided by selector", () => {
    const strikerWithGoalkeeperSecondary: DisplayPlayer = {
      id: "10",
      name: "Adriano",
      primaryPosition: Position.STRIKER,
      secondaryPositions: [Position.GOALKEEPER],
    };
    const goalkeeper: DisplayPlayer = {
      id: "11",
      name: "Bento",
      primaryPosition: Position.GOALKEEPER,
      secondaryPositions: [],
    };

    const sorted = sortByPositionHierarchy(
      [strikerWithGoalkeeperSecondary, goalkeeper],
      (player) => player.primaryPosition,
      (player) => player.name,
    );

    expect(sorted[0].id).toBe(goalkeeper.id);
    expect(sorted[1].id).toBe(strikerWithGoalkeeperSecondary.id);
  });
});