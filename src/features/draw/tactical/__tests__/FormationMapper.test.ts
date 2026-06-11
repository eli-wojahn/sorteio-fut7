import { describe, expect, it } from "vitest";
import { DominantFoot, Position } from "../../../../core/domain/football-domain";
import type { TeamDisplayPlayer } from "../../utils/drawPreparation";
import { buildInitialLayout, mapTeamToFormation, movePlayers, normalizeLayout } from "../FormationMapper";

function makePlayer(id: string, name: string, position: Position, totalStrength = 70): TeamDisplayPlayer {
  return {
    id,
    name,
    position,
    totalStrength,
    selected: true,
    dominantFoot: DominantFoot.RIGHT,
    secondaryPositions: [],
    lockedForDraw: false,
  };
}

describe("FormationMapper", () => {
  it("maps players to default tactical slots respecting position priority", () => {
    const players: TeamDisplayPlayer[] = [
      makePlayer("gk", "Goleiro", Position.GOALKEEPER),
      makePlayer("d1", "Defensor 1", Position.DEFENDER),
      makePlayer("d2", "Defensor 2", Position.DEFENDER),
      makePlayer("m1", "Meio 1", Position.MIDFIELDER),
      makePlayer("w1", "Winger", Position.WINGER),
      makePlayer("s1", "Atacante", Position.STRIKER),
      makePlayer("r1", "Reserva 1", Position.MIDFIELDER),
      makePlayer("r2", "Reserva 2", Position.DEFENDER),
    ];

    const formation = mapTeamToFormation(players);

    expect(formation.slots.GOALKEEPER?.id).toBe("gk");
    expect(formation.slots.LEFT_DEF?.id).toBe("d1");
    expect(formation.slots.RIGHT_DEF?.id).toBe("d2");
    expect(formation.slots.LEFT_MID?.id).toBe("m1");
    expect(formation.slots.RIGHT_MID?.id).toBe("w1");
    expect(formation.slots.STRIKER?.id).toBe("s1");
    expect(formation.bench.map((player) => player.id)).toEqual(["r1", "r2"]);
  });

  it("swaps players between field and bench", () => {
    const players: TeamDisplayPlayer[] = [
      makePlayer("gk", "Goleiro", Position.GOALKEEPER),
      makePlayer("d1", "Defensor 1", Position.DEFENDER),
      makePlayer("d2", "Defensor 2", Position.DEFENDER),
      makePlayer("m1", "Meio 1", Position.MIDFIELDER),
      makePlayer("w1", "Winger", Position.WINGER),
      makePlayer("s1", "Atacante", Position.STRIKER),
      makePlayer("r1", "Reserva 1", Position.MIDFIELDER),
      makePlayer("r2", "Reserva 2", Position.DEFENDER),
    ];

    const layout = buildInitialLayout(players);
    const moved = movePlayers(layout, { kind: "bench", index: 0 }, { kind: "slot", slot: "LEFT_MID" });

    expect(moved.slots.LEFT_MID).toBe("r1");
    expect(moved.bench[0]).toBe("m1");
  });

  it("normalizes saved layout by removing duplicates and invalid players", () => {
    const players: TeamDisplayPlayer[] = [
      makePlayer("gk", "Goleiro", Position.GOALKEEPER),
      makePlayer("d1", "Defensor 1", Position.DEFENDER),
      makePlayer("d2", "Defensor 2", Position.DEFENDER),
      makePlayer("m1", "Meio 1", Position.MIDFIELDER),
      makePlayer("w1", "Winger", Position.WINGER),
      makePlayer("s1", "Atacante", Position.STRIKER),
      makePlayer("r1", "Reserva 1", Position.MIDFIELDER),
      makePlayer("r2", "Reserva 2", Position.DEFENDER),
    ];

    const normalized = normalizeLayout(
      {
        slots: {
          GOALKEEPER: "gk",
          LEFT_DEF: "d1",
          RIGHT_DEF: "d1",
          LEFT_MID: "invalido",
          RIGHT_MID: "w1",
          STRIKER: null,
        },
        bench: ["r1", "r1"],
      },
      players,
    );

    const ids = [
      normalized.slots.GOALKEEPER,
      normalized.slots.LEFT_DEF,
      normalized.slots.RIGHT_DEF,
      normalized.slots.LEFT_MID,
      normalized.slots.RIGHT_MID,
      normalized.slots.STRIKER,
      ...normalized.bench,
    ].filter((value): value is string => Boolean(value));

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("s1");
    expect(ids).toContain("r2");
  });

  it("keeps the strongest goalkeeper in goal and benches weaker extra goalkeeper", () => {
    const players: TeamDisplayPlayer[] = [
      makePlayer("gk-weak", "Goleiro Fraco", Position.GOALKEEPER, 60),
      makePlayer("gk-strong", "Goleiro Forte", Position.GOALKEEPER, 92),
      makePlayer("d1", "Defensor 1", Position.DEFENDER),
      makePlayer("d2", "Defensor 2", Position.DEFENDER),
      makePlayer("m1", "Meio 1", Position.MIDFIELDER),
      makePlayer("w1", "Winger", Position.WINGER),
      makePlayer("s1", "Atacante", Position.STRIKER),
    ];

    const formation = mapTeamToFormation(players);

    expect(formation.slots.GOALKEEPER?.id).toBe("gk-strong");
    expect(formation.bench.map((player) => player.id)).toContain("gk-weak");
  });
});
