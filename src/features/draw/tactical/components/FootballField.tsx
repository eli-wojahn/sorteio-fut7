"use client";

import { useDroppable } from "@dnd-kit/core";
import type { TeamDisplayPlayer } from "../../utils/drawPreparation";
import { SLOT_COORDINATES, STARTER_SLOTS, type TacticalSlot } from "../types";
import { PlayerMarker } from "./PlayerMarker";

interface FootballFieldProps {
  readonly slots: Record<TacticalSlot, TeamDisplayPlayer | null>;
  readonly team: "A" | "B";
}

const SLOT_LABELS: Record<TacticalSlot, string> = {
  GOALKEEPER: "Goleiro",
  LEFT_DEF: "Defesa Esq",
  RIGHT_DEF: "Defesa Dir",
  LEFT_MID: "Meio Esq",
  RIGHT_MID: "Meio Dir",
  STRIKER: "Ataque",
};

interface FieldSlotProps {
  readonly slot: TacticalSlot;
  readonly player: TeamDisplayPlayer | null;
  readonly team: "A" | "B";
}

function FieldSlot({ slot, player, team }: FieldSlotProps) {
  const coordinates = SLOT_COORDINATES[slot];
  const { isOver, setNodeRef } = useDroppable({
    id: `${team}:slot:${slot}`,
  });

  return (
    <div
      ref={setNodeRef}
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${coordinates.x}%`,
        top: `${coordinates.y}%`,
      }}
    >
      {player ? (
        <PlayerMarker player={player} dragId={`${team}:slot:${slot}:player:${player.id}`} />
      ) : (
        <div
          className={`grid h-12 w-12 place-items-center rounded-full border border-dashed p-1 text-center text-[7px] font-semibold uppercase tracking-[0.12em] sm:h-14 sm:w-14 sm:text-[8px] ${
            isOver ? "border-amber-300 bg-amber-100/80 text-amber-800" : "border-white/70 bg-white/45 text-white"
          }`}
        >
          <span>{SLOT_LABELS[slot]}</span>
        </div>
      )}
    </div>
  );
}

export function FootballField({ slots, team }: FootballFieldProps) {
  return (
    <div className="relative mx-auto w-full overflow-hidden rounded-2xl border border-zinc-200 bg-emerald-900 shadow-lg">
      <div
        className="relative aspect-[4/5] w-full bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/campo-fut7-v (1).png')",
        }}
      >
        {STARTER_SLOTS.map((slot) => (
          <FieldSlot key={slot} slot={slot} player={slots[slot]} team={team} />
        ))}
      </div>
    </div>
  );
}
