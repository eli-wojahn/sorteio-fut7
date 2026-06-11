import { Position } from "../../../core/domain/football-domain";
import type { TeamDisplayPlayer } from "../utils/drawPreparation";
import { STARTER_SLOTS, type PlayerLocation, type TacticalFormation, type TacticalLayout, type TacticalSlot } from "./types";

const BENCH_SIZE = 2;

const SLOT_PRIORITY: Record<TacticalSlot, Position[]> = {
  GOALKEEPER: [Position.GOALKEEPER],
  LEFT_DEF: [Position.DEFENDER],
  RIGHT_DEF: [Position.DEFENDER],
  LEFT_MID: [Position.MIDFIELDER, Position.WINGER],
  RIGHT_MID: [Position.MIDFIELDER, Position.WINGER],
  STRIKER: [Position.STRIKER, Position.CENTER_FORWARD],
};

function makeEmptyLayout(): TacticalLayout {
  return {
    slots: {
      GOALKEEPER: null,
      LEFT_DEF: null,
      RIGHT_DEF: null,
      LEFT_MID: null,
      RIGHT_MID: null,
      STRIKER: null,
    },
    bench: Array.from({ length: BENCH_SIZE }, () => null),
  };
}

function pickNextMatching(
  players: readonly TeamDisplayPlayer[],
  usedIds: Set<string>,
  allowed: readonly Position[],
): TeamDisplayPlayer | undefined {
  return players.find((player) => !usedIds.has(player.id) && allowed.includes(player.position));
}

function pickBestGoalkeeper(players: readonly TeamDisplayPlayer[], usedIds: Set<string>): TeamDisplayPlayer | undefined {
  return players
    .filter((player) => !usedIds.has(player.id) && player.position === Position.GOALKEEPER)
    .sort((left, right) => right.totalStrength - left.totalStrength)[0];
}

function pickNextRemaining(players: readonly TeamDisplayPlayer[], usedIds: Set<string>): TeamDisplayPlayer | undefined {
  const nextOutfield = players.find((player) => !usedIds.has(player.id) && player.position !== Position.GOALKEEPER);

  if (nextOutfield) {
    return nextOutfield;
  }

  return players.find((player) => !usedIds.has(player.id));
}

export function mapTeamToFormation(players: readonly TeamDisplayPlayer[]): TacticalFormation {
  const usedIds = new Set<string>();
  const slotPlayers: TacticalFormation["slots"] = {
    GOALKEEPER: null,
    LEFT_DEF: null,
    RIGHT_DEF: null,
    LEFT_MID: null,
    RIGHT_MID: null,
    STRIKER: null,
  };

  for (const slot of STARTER_SLOTS) {
    const matching =
      slot === "GOALKEEPER"
        ? pickBestGoalkeeper(players, usedIds)
        : pickNextMatching(players, usedIds, SLOT_PRIORITY[slot]);

    if (matching) {
      slotPlayers[slot] = matching;
      usedIds.add(matching.id);
    }
  }

  for (const slot of STARTER_SLOTS) {
    if (slotPlayers[slot]) {
      continue;
    }

    const fallback = pickNextRemaining(players, usedIds);
    if (!fallback) {
      break;
    }

    slotPlayers[slot] = fallback;
    usedIds.add(fallback.id);
  }

  const bench = players.filter((player) => !usedIds.has(player.id));

  return {
    slots: slotPlayers,
    bench,
  };
}

export function buildInitialLayout(players: readonly TeamDisplayPlayer[]): TacticalLayout {
  const mapped = mapTeamToFormation(players);

  return {
    slots: {
      GOALKEEPER: mapped.slots.GOALKEEPER?.id ?? null,
      LEFT_DEF: mapped.slots.LEFT_DEF?.id ?? null,
      RIGHT_DEF: mapped.slots.RIGHT_DEF?.id ?? null,
      LEFT_MID: mapped.slots.LEFT_MID?.id ?? null,
      RIGHT_MID: mapped.slots.RIGHT_MID?.id ?? null,
      STRIKER: mapped.slots.STRIKER?.id ?? null,
    },
    bench: Array.from({ length: BENCH_SIZE }, (_, index) => mapped.bench[index]?.id ?? null),
  };
}

function getPlayerAt(layout: TacticalLayout, location: PlayerLocation): string | null {
  if (location.kind === "slot") {
    return layout.slots[location.slot];
  }

  return layout.bench[location.index] ?? null;
}

function setPlayerAt(layout: TacticalLayout, location: PlayerLocation, playerId: string | null): TacticalLayout {
  if (location.kind === "slot") {
    return {
      ...layout,
      slots: {
        ...layout.slots,
        [location.slot]: playerId,
      },
    };
  }

  const nextBench = [...layout.bench];
  nextBench[location.index] = playerId;

  return {
    ...layout,
    bench: nextBench,
  };
}

export function movePlayers(layout: TacticalLayout, source: PlayerLocation, destination: PlayerLocation): TacticalLayout {
  const sourcePlayer = getPlayerAt(layout, source);
  const destinationPlayer = getPlayerAt(layout, destination);

  if (!sourcePlayer) {
    return layout;
  }

  const withDestination = setPlayerAt(layout, destination, sourcePlayer);
  return setPlayerAt(withDestination, source, destinationPlayer);
}

export function hydrateFormation(
  players: readonly TeamDisplayPlayer[],
  layout: TacticalLayout,
): TacticalFormation {
  const byId = new Map(players.map((player) => [player.id, player]));

  return {
    slots: {
      GOALKEEPER: layout.slots.GOALKEEPER ? byId.get(layout.slots.GOALKEEPER) ?? null : null,
      LEFT_DEF: layout.slots.LEFT_DEF ? byId.get(layout.slots.LEFT_DEF) ?? null : null,
      RIGHT_DEF: layout.slots.RIGHT_DEF ? byId.get(layout.slots.RIGHT_DEF) ?? null : null,
      LEFT_MID: layout.slots.LEFT_MID ? byId.get(layout.slots.LEFT_MID) ?? null : null,
      RIGHT_MID: layout.slots.RIGHT_MID ? byId.get(layout.slots.RIGHT_MID) ?? null : null,
      STRIKER: layout.slots.STRIKER ? byId.get(layout.slots.STRIKER) ?? null : null,
    },
    bench: layout.bench
      .map((playerId) => (playerId ? byId.get(playerId) ?? null : null))
      .filter((player): player is TeamDisplayPlayer => Boolean(player)),
  };
}

export function normalizeLayout(layout: TacticalLayout, players: readonly TeamDisplayPlayer[]): TacticalLayout {
  const validIds = new Set(players.map((player) => player.id));
  const next = makeEmptyLayout();

  for (const slot of STARTER_SLOTS) {
    const playerId = layout.slots[slot];
    next.slots[slot] = playerId && validIds.has(playerId) ? playerId : null;
  }

  for (let index = 0; index < next.bench.length; index += 1) {
    const playerId = layout.bench[index] ?? null;
    next.bench[index] = playerId && validIds.has(playerId) ? playerId : null;
  }

  const used = new Set<string>();

  for (const slot of STARTER_SLOTS) {
    const playerId = next.slots[slot];
    if (!playerId) {
      continue;
    }

    if (used.has(playerId)) {
      next.slots[slot] = null;
      continue;
    }

    used.add(playerId);
  }

  for (let index = 0; index < next.bench.length; index += 1) {
    const playerId = next.bench[index];
    if (!playerId) {
      continue;
    }

    if (used.has(playerId)) {
      next.bench[index] = null;
      continue;
    }

    used.add(playerId);
  }

  for (const player of players) {
    if (used.has(player.id)) {
      continue;
    }

    const emptySlot = STARTER_SLOTS.find((slot) => !next.slots[slot]);
    if (emptySlot) {
      next.slots[emptySlot] = player.id;
      used.add(player.id);
      continue;
    }

    const emptyBenchIndex = next.bench.findIndex((value) => !value);
    if (emptyBenchIndex >= 0) {
      next.bench[emptyBenchIndex] = player.id;
      used.add(player.id);
    }
  }

  return next;
}
