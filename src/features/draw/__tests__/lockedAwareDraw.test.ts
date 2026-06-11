import { describe, expect, it } from "vitest";
import { Position } from "../../../core/domain/football-domain";
import type { Player } from "../../../domain/draw";
import { drawBalancedTeamsRespectingLocks } from "../utils/lockedAwareDraw";

function p(id: string, strength: number, position: Position): Player {
  return {
    id,
    name: `Player ${id}`,
    position,
    totalStrength: strength,
    selected: true,
  };
}

describe("drawBalancedTeamsRespectingLocks", () => {
  it("keeps all locked players in the final draw", () => {
    const eligible = [
      p("1", 90, Position.GOALKEEPER),
      p("2", 86, Position.DEFENDER),
      p("3", 84, Position.MIDFIELDER),
      p("4", 82, Position.STRIKER),
      p("5", 80, Position.WINGER),
      p("6", 78, Position.DEFENDER),
    ];

    const result = drawBalancedTeamsRespectingLocks({
      eligiblePlayers: eligible,
      lockedPlayerIds: ["1", "3"],
    });

    const ids = [...result.teamA, ...result.teamB].map((player) => player.id);
    expect(ids).toContain("1");
    expect(ids).toContain("3");
  });

  it("returns a deterministic result when only locked players are available", () => {
    const eligible = [
      p("1", 90, Position.GOALKEEPER),
      p("2", 88, Position.DEFENDER),
      p("3", 86, Position.DEFENDER),
    ];

    const result = drawBalancedTeamsRespectingLocks({
      eligiblePlayers: eligible,
      lockedPlayerIds: ["1", "2", "3"],
    });

    expect(result.teamA.length + result.teamB.length).toBe(3);
    expect(Math.abs(result.teamA.length - result.teamB.length)).toBeLessThanOrEqual(1);
  });

  it("keeps strengths close while respecting locked pre-allocation", () => {
    const eligible = [
      p("1", 98, Position.STRIKER),
      p("2", 95, Position.MIDFIELDER),
      p("3", 92, Position.DEFENDER),
      p("4", 90, Position.DEFENDER),
      p("5", 88, Position.WINGER),
      p("6", 86, Position.CENTER_FORWARD),
      p("7", 84, Position.MIDFIELDER),
      p("8", 82, Position.WINGER),
    ];

    const result = drawBalancedTeamsRespectingLocks({
      eligiblePlayers: eligible,
      lockedPlayerIds: ["1", "5"],
    });

    expect(result.difference).toBeLessThanOrEqual(25);
  });

  it("does not stack two goalkeepers on the same team when distribution can be balanced", () => {
    const eligible = [
      p("1", 92, Position.GOALKEEPER),
      p("2", 88, Position.GOALKEEPER),
      p("3", 90, Position.DEFENDER),
      p("4", 86, Position.DEFENDER),
      p("5", 84, Position.MIDFIELDER),
      p("6", 82, Position.MIDFIELDER),
    ];

    const result = drawBalancedTeamsRespectingLocks({
      eligiblePlayers: eligible,
      lockedPlayerIds: ["1"],
    });

    const gkA = result.teamA.filter((player) => player.position === Position.GOALKEEPER).length;
    const gkB = result.teamB.filter((player) => player.position === Position.GOALKEEPER).length;

    expect(gkA).toBe(1);
    expect(gkB).toBe(1);
  });

  it("keeps center forwards balanced even with locked players", () => {
    const eligible = [
      p("1", 94, Position.CENTER_FORWARD),
      p("2", 90, Position.CENTER_FORWARD),
      p("3", 86, Position.CENTER_FORWARD),
      p("4", 82, Position.CENTER_FORWARD),
      p("5", 88, Position.DEFENDER),
      p("6", 84, Position.DEFENDER),
      p("7", 80, Position.MIDFIELDER),
      p("8", 78, Position.MIDFIELDER),
    ];

    const result = drawBalancedTeamsRespectingLocks({
      eligiblePlayers: eligible,
      lockedPlayerIds: ["1", "6"],
    });

    const pivotsA = result.teamA.filter((player) => player.position === Position.CENTER_FORWARD).length;
    const pivotsB = result.teamB.filter((player) => player.position === Position.CENTER_FORWARD).length;

    expect(Math.abs(pivotsA - pivotsB)).toBeLessThanOrEqual(1);
  });
});
