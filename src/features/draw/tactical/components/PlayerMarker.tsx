"use client";

import { useDraggable } from "@dnd-kit/core";
import type { TeamDisplayPlayer } from "../../utils/drawPreparation";

interface PlayerMarkerProps {
  readonly player: TeamDisplayPlayer;
  readonly dragId: string;
  readonly compact?: boolean;
}

export function PlayerMarker({ player, dragId, compact = false }: PlayerMarkerProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: dragId,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`grid place-items-center rounded-full border border-white/40 text-center shadow transition active:cursor-grabbing ${
        compact
          ? "h-10 w-10 bg-emerald-700/95 text-white sm:h-12 sm:w-12"
          : "h-12 w-12 bg-[linear-gradient(145deg,rgba(6,95,70,0.95),rgba(17,94,89,0.95))] text-white sm:h-14 sm:w-14"
      } ${isDragging ? "opacity-60" : "opacity-100"}`}
      style={style}
      {...listeners}
      {...attributes}
    >
      <span className="flex max-w-full flex-col items-center px-2">
        <span className={`w-full truncate font-semibold ${compact ? "text-[9px] sm:text-[10px]" : "text-[9px] sm:text-[10px]"}`}>{player.name}</span>
        <span className={`text-white/90 ${compact ? "text-[9px] sm:text-[10px]" : "text-[9px] sm:text-[10px]"}`}>{player.totalStrength.toFixed(1)}</span>
      </span>
    </button>
  );
}
