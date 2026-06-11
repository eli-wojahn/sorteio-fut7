"use client";

import { DndContext, type DragEndEvent } from "@dnd-kit/core";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSmartDraw } from "../../hooks/useSmartDraw";
import type { TeamDisplayPlayer } from "../../utils/drawPreparation";
import { LocalTacticalStorage } from "../../../../storage/tacticalStorage";
import { buildInitialLayout, hydrateFormation, movePlayers, normalizeLayout } from "../FormationMapper";
import { STARTER_SLOTS, type PlayerLocation, type TacticalLayout, type TacticalSlot } from "../types";
import { BenchPlayers } from "./BenchPlayers";
import { FootballField } from "./FootballField";

type TeamKey = "A" | "B";

type LayoutMap = Partial<Record<TeamKey, TacticalLayout>>;

interface TeamHydratedView {
  readonly slots: Record<TacticalSlot, TeamDisplayPlayer | null>;
  readonly benchPlayers: ReadonlyArray<TeamDisplayPlayer | null>;
}

const EMPTY_SLOTS: Record<TacticalSlot, TeamDisplayPlayer | null> = {
  GOALKEEPER: null,
  LEFT_DEF: null,
  RIGHT_DEF: null,
  LEFT_MID: null,
  RIGHT_MID: null,
  STRIKER: null,
};

interface TeamPanelProps {
  readonly title: string;
  readonly teamKey: TeamKey;
  readonly slots: Record<TacticalSlot, TeamDisplayPlayer | null>;
  readonly benchPlayers: ReadonlyArray<TeamDisplayPlayer | null>;
  readonly reverseBench: boolean;
}

function TeamPanel({ title, teamKey, slots, benchPlayers, reverseBench }: TeamPanelProps) {
  const panelDirection = reverseBench ? "xl:flex-row-reverse" : "xl:flex-row";

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <h2 className="text-xl font-semibold text-zinc-900">{title}</h2>
      <div className={`flex min-w-0 flex-col gap-4 ${panelDirection} xl:items-start xl:gap-6`}>
        <div className="w-full min-w-0 xl:w-48 xl:flex-none">
          <BenchPlayers team={teamKey} players={benchPlayers} />
        </div>
        <div className="min-w-0 flex-1">
          <FootballField team={teamKey} slots={slots} />
        </div>
      </div>
    </div>
  );
}

function isTacticalSlot(value: string): value is TacticalSlot {
  return STARTER_SLOTS.includes(value as TacticalSlot);
}

interface ParsedDragId {
  readonly team: TeamKey;
  readonly location: PlayerLocation;
}

function parseLocationFromDragId(id: string): ParsedDragId | null {
  const parts = id.split(":");
  if (parts.length < 2) return null;

  const teamPart = parts[0];
  const teamKey = (teamPart === "A" || teamPart === "B" ? teamPart : null) as TeamKey | null;

  if (!teamKey) {
    return null;
  }

  const kind = parts[1];
  const value = parts[2];

  if (kind === "slot" && value && isTacticalSlot(value)) {
    return { team: teamKey, location: { kind: "slot", slot: value } };
  }

  if (kind === "bench" && value) {
    const index = Number.parseInt(value, 10);
    if (Number.isNaN(index)) {
      return null;
    }

    return { team: teamKey, location: { kind: "bench", index } };
  }

  return null;
}

function getTeamTacticalKey(lineupId: string | undefined, teamKey: TeamKey, players: readonly TeamDisplayPlayer[]): string {
  const playersHash = players.map((player) => player.id).join("|");
  return `${lineupId ?? "no-lineup"}:${teamKey}:${playersHash}`;
}

export function TacticalBoard() {
  const { isReady, lastDraw } = useSmartDraw();
  const tacticalStorage = useMemo(() => new LocalTacticalStorage(), []);
  const [layouts, setLayouts] = useState<LayoutMap>({});

  const teams = useMemo(
    () => ({
      A: lastDraw?.teamAPlayers ?? [],
      B: lastDraw?.teamBPlayers ?? [],
    }),
    [lastDraw],
  );

  const hydratedTeams = useMemo<Record<TeamKey, TeamHydratedView>>(() => {
    const next: Record<TeamKey, TeamHydratedView> = {
      A: { slots: EMPTY_SLOTS, benchPlayers: [null, null] },
      B: { slots: EMPTY_SLOTS, benchPlayers: [null, null] },
    };

    for (const teamKey of ["A", "B"] as const) {
      const players = teams[teamKey];
      if (players.length === 0) {
        continue;
      }

      const layout = layouts[teamKey] ?? buildInitialLayout(players);
      const hydrated = hydrateFormation(players, layout);
      const playersById = new Map(players.map((player) => [player.id, player]));
      const benchPlayers = [
        layout.bench[0] ? playersById.get(layout.bench[0]) ?? null : null,
        layout.bench[1] ? playersById.get(layout.bench[1]) ?? null : null,
      ];

      next[teamKey] = {
        slots: hydrated.slots,
        benchPlayers,
      };
    }

    return next;
  }, [layouts, teams]);

  useEffect(() => {
    if (!lastDraw) {
      setLayouts({});
      return;
    }

    const next: LayoutMap = {};

    for (const teamKey of ["A", "B"] as const) {
      const players = teams[teamKey];
      const key = getTeamTacticalKey(lastDraw.lineupId, teamKey, players);
      const saved = tacticalStorage.getLayout(
        key,
        players.map((player) => player.id),
      );

      const baseLayout = saved ? normalizeLayout(saved, players) : buildInitialLayout(players);
      next[teamKey] = baseLayout;
    }

    setLayouts(next);
  }, [lastDraw, tacticalStorage, teams]);

  const persistLayout = (teamKey: TeamKey, layout: TacticalLayout): void => {
    if (!lastDraw) {
      return;
    }

    const players = teams[teamKey];
    const key = getTeamTacticalKey(lastDraw.lineupId, teamKey, players);
    tacticalStorage.saveLayout(
      key,
      players.map((player) => player.id),
      layout,
    );

    setLayouts((current) => ({
      ...current,
      [teamKey]: layout,
    }));
  };

  const handleDragEnd = (event: DragEndEvent): void => {
    const source = parseLocationFromDragId(String(event.active.id));
    const destination = event.over ? parseLocationFromDragId(String(event.over.id)) : null;

    if (!source || !destination || source.team !== destination.team) {
      return;
    }

    const teamKey = source.team;
    const currentLayout = layouts[teamKey] ?? buildInitialLayout(teams[teamKey]);
    const nextLayout = movePlayers(currentLayout, source.location, destination.location);

    if (nextLayout !== currentLayout) {
      persistLayout(teamKey, nextLayout);
    }
  };

  if (!isReady) {
    return <div className="rounded-[2rem] border border-zinc-200 bg-white p-8 text-sm text-zinc-500">Carregando visualizacao tatica...</div>;
  }

  if (!lastDraw) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 rounded-[2rem] border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">Visualizacao tatica</h1>
        <p className="text-sm leading-7 text-zinc-600">Nenhum sorteio encontrado. Gere um sorteio para visualizar os jogadores no campo.</p>
        <Link href="/sorteio" className="inline-flex w-fit rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800">
          Ir para sorteio
        </Link>
      </div>
    );
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="mx-auto flex w-full max-w-[96rem] flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] border border-emerald-200 bg-[linear-gradient(140deg,#ecfdf5_0%,#f8fafc_45%,#eef2ff_100%)] p-8 shadow-sm">
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-emerald-700">CAMPO TÁTICO</h1>
        </section>

        <section className="space-y-4">
          <div className="grid gap-10 xl:grid-cols-2 xl:items-start">
            <TeamPanel
              title="Time A"
              teamKey="A"
              reverseBench={false}
              slots={hydratedTeams.A.slots}
              benchPlayers={hydratedTeams.A.benchPlayers}
            />

            <TeamPanel
              title="Time B"
              teamKey="B"
              reverseBench={true}
              slots={hydratedTeams.B.slots}
              benchPlayers={hydratedTeams.B.benchPlayers}
            />
          </div>
        </section>
      </div>
    </DndContext>
  );
}
