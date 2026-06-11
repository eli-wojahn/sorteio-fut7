import { Position } from "./football-domain";

const positionSortOrder: Readonly<Record<Position, number>> = {
  [Position.GOALKEEPER]: 0,
  [Position.DEFENDER]: 1,
  [Position.MIDFIELDER]: 2,
  [Position.WINGER]: 3,
  [Position.STRIKER]: 4,
  [Position.CENTER_FORWARD]: 5,
};

export function sortByPositionHierarchy<T>(
  items: readonly T[],
  getPrimaryPosition: (item: T) => Position,
  getName: (item: T) => string,
): T[] {
  return [...items].sort((left, right) => {
    const positionDelta = positionSortOrder[getPrimaryPosition(left)] - positionSortOrder[getPrimaryPosition(right)];

    if (positionDelta !== 0) {
      return positionDelta;
    }

    return getName(left).localeCompare(getName(right), "pt-BR", { sensitivity: "base" });
  });
}