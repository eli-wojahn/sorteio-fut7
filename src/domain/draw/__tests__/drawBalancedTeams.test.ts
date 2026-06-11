import { describe, expect, it } from "vitest";
import { Position } from "../../../core/domain/football-domain";
import { drawBalancedTeams } from "../drawBalancedTeams";
import type { Player } from "../types";

function p(id: number, strength: number, position: Position, selected = true): Player {
  return {
    id: `p-${id}`,
    name: `Player ${id}`,
    position,
    totalStrength: strength,
    selected,
  };
}

describe("drawBalancedTeams", () => {
  it("handles even number of selected players", () => {
    const result = drawBalancedTeams([
      p(1, 95, Position.STRIKER),
      p(2, 92, Position.MIDFIELDER),
      p(3, 90, Position.DEFENDER),
      p(4, 88, Position.WINGER),
      p(5, 86, Position.CENTER_FORWARD),
      p(6, 84, Position.DEFENDER),
      p(7, 82, Position.WINGER),
      p(8, 80, Position.MIDFIELDER),
      p(9, 10, Position.STRIKER, false),
    ]);

    expect(result.teamA.length + result.teamB.length).toBe(8);
    expect(Math.abs(result.teamA.length - result.teamB.length)).toBe(0);
  });

  it("handles odd number of selected players with at most one player difference", () => {
    const result = drawBalancedTeams([
      p(1, 95, Position.STRIKER),
      p(2, 90, Position.MIDFIELDER),
      p(3, 85, Position.DEFENDER),
      p(4, 80, Position.WINGER),
      p(5, 75, Position.CENTER_FORWARD),
      p(6, 70, Position.DEFENDER),
      p(7, 65, Position.WINGER),
    ]);

    expect(Math.abs(result.teamA.length - result.teamB.length)).toBeLessThanOrEqual(1);
  });

  it("puts one goalkeeper in each team when there are exactly two goalkeepers", () => {
    const result = drawBalancedTeams([
      p(1, 90, Position.GOALKEEPER),
      p(2, 88, Position.GOALKEEPER),
      p(3, 86, Position.DEFENDER),
      p(4, 84, Position.DEFENDER),
      p(5, 82, Position.MIDFIELDER),
      p(6, 80, Position.MIDFIELDER),
    ]);

    const gkA = result.teamA.filter((player) => player.position === Position.GOALKEEPER).length;
    const gkB = result.teamB.filter((player) => player.position === Position.GOALKEEPER).length;

    expect(gkA).toBe(1);
    expect(gkB).toBe(1);
  });

  it("handles only one goalkeeper by keeping a valid distribution", () => {
    const result = drawBalancedTeams([
      p(1, 92, Position.GOALKEEPER),
      p(2, 88, Position.DEFENDER),
      p(3, 86, Position.DEFENDER),
      p(4, 84, Position.MIDFIELDER),
      p(5, 82, Position.WINGER),
      p(6, 80, Position.STRIKER),
    ]);

    const gkA = result.teamA.filter((player) => player.position === Position.GOALKEEPER).length;
    const gkB = result.teamB.filter((player) => player.position === Position.GOALKEEPER).length;

    expect(gkA + gkB).toBe(1);
    expect(Math.abs(gkA - gkB)).toBe(1);
  });

  it("keeps team strengths close after optimization", () => {
    const result = drawBalancedTeams([
      p(1, 100, Position.STRIKER),
      p(2, 97, Position.MIDFIELDER),
      p(3, 94, Position.DEFENDER),
      p(4, 90, Position.WINGER),
      p(5, 88, Position.CENTER_FORWARD),
      p(6, 85, Position.DEFENDER),
      p(7, 82, Position.MIDFIELDER),
      p(8, 80, Position.WINGER),
      p(9, 78, Position.STRIKER),
      p(10, 76, Position.DEFENDER),
    ]);

    expect(result.difference).toBeLessThanOrEqual(20);
  });

  it("distributes multiple defenders in a balanced way", () => {
    const result = drawBalancedTeams([
      p(1, 95, Position.DEFENDER),
      p(2, 92, Position.DEFENDER),
      p(3, 89, Position.DEFENDER),
      p(4, 86, Position.DEFENDER),
      p(5, 83, Position.STRIKER),
      p(6, 80, Position.STRIKER),
      p(7, 77, Position.STRIKER),
      p(8, 74, Position.STRIKER),
    ]);

    const defendersA = result.teamA.filter((player) => player.position === Position.DEFENDER).length;
    const defendersB = result.teamB.filter((player) => player.position === Position.DEFENDER).length;

    expect(Math.abs(defendersA - defendersB)).toBeLessThanOrEqual(1);
  });

  it("distributes multiple strikers in a balanced way", () => {
    const result = drawBalancedTeams([
      p(1, 95, Position.STRIKER),
      p(2, 93, Position.STRIKER),
      p(3, 91, Position.STRIKER),
      p(4, 89, Position.STRIKER),
      p(5, 87, Position.DEFENDER),
      p(6, 85, Position.DEFENDER),
      p(7, 83, Position.MIDFIELDER),
      p(8, 81, Position.MIDFIELDER),
    ]);

    const strikersA = result.teamA.filter((player) => player.position === Position.STRIKER).length;
    const strikersB = result.teamB.filter((player) => player.position === Position.STRIKER).length;

    expect(Math.abs(strikersA - strikersB)).toBeLessThanOrEqual(1);
  });

  it("balances center forwards in a balanced way", () => {
    const result = drawBalancedTeams([
      p(1, 94, Position.CENTER_FORWARD),
      p(2, 90, Position.CENTER_FORWARD),
      p(3, 86, Position.CENTER_FORWARD),
      p(4, 82, Position.CENTER_FORWARD),
      p(5, 88, Position.DEFENDER),
      p(6, 84, Position.DEFENDER),
      p(7, 80, Position.MIDFIELDER),
      p(8, 78, Position.MIDFIELDER),
    ]);

    const pivotsA = result.teamA.filter((player) => player.position === Position.CENTER_FORWARD).length;
    const pivotsB = result.teamB.filter((player) => player.position === Position.CENTER_FORWARD).length;

    expect(Math.abs(pivotsA - pivotsB)).toBeLessThanOrEqual(1);
  });

  it("optimizes strength without breaking positional balance", () => {
    const result = drawBalancedTeams([
      p(1, 99, Position.GOALKEEPER),
      p(2, 91, Position.GOALKEEPER),
      p(3, 98, Position.DEFENDER),
      p(4, 84, Position.DEFENDER),
      p(5, 96, Position.MIDFIELDER),
      p(6, 82, Position.MIDFIELDER),
      p(7, 94, Position.WINGER),
      p(8, 80, Position.WINGER),
      p(9, 92, Position.STRIKER),
      p(10, 78, Position.STRIKER),
      p(11, 90, Position.CENTER_FORWARD),
      p(12, 76, Position.CENTER_FORWARD),
    ]);

    expect(result.difference).toBeLessThanOrEqual(8);

    const positions = [
      Position.GOALKEEPER,
      Position.DEFENDER,
      Position.MIDFIELDER,
      Position.WINGER,
      Position.STRIKER,
      Position.CENTER_FORWARD,
    ];

    for (const position of positions) {
      const countA = result.teamA.filter((player) => player.position === position).length;
      const countB = result.teamB.filter((player) => player.position === position).length;

      expect(Math.abs(countA - countB)).toBeLessThanOrEqual(1);
    }
  });
});
