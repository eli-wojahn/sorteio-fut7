"use client";

import { useDroppable } from "@dnd-kit/core";
import type { TeamDisplayPlayer } from "../../utils/drawPreparation";
import { PlayerMarker } from "./PlayerMarker";

interface BenchPlayersProps {
  readonly players: ReadonlyArray<TeamDisplayPlayer | null>;
  readonly team: "A" | "B";
}

interface BenchSlotProps {
  readonly index: number;
  readonly player: TeamDisplayPlayer | null;
  readonly team: "A" | "B";
}

function BenchSlot({ index, player, team }: BenchSlotProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: `${team}:bench:${index}`,
  });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl border border-dashed p-2 transition ${
        isOver ? "border-amber-300 bg-amber-100/70" : "border-zinc-300 bg-zinc-100"
      }`}
    >
      {player ? (
        <PlayerMarker player={player} dragId={`${team}:bench:${index}:player:${player.id}`} compact />
      ) : (
        <div className="flex h-[52px] items-center justify-center text-xs font-medium uppercase tracking-[0.14em] text-zinc-500">
          Reserva {index + 1}
        </div>
      )}
    </div>
  );
}

export function BenchPlayers({ players, team }: BenchPlayersProps) {
  return (
    <section className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-600">Reservas</p>
      <div className="grid gap-3 grid-cols-2 xl:grid-cols-1">
        {players.map((player, index) => (
          <BenchSlot key={`bench-slot-${index}`} index={index} player={player} team={team} />
        ))}
      </div>
    </section>
  );
}
