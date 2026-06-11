"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AvailabilityStatus, Position } from "../../../core/domain/football-domain";
import { positionLabels } from "../../../core/domain/positionLabels";
import { useCurrentLineup } from "../hooks/useCurrentLineup";
import { sortPlayersForLineup } from "../utils/lineupModel";

const availabilityLabels: Record<AvailabilityStatus, string> = {
  CONFIRMED: "Confirmado",
  PENDING: "Pendente",
  DECLINED: "Fora",
};

const availabilityTextClassName: Record<AvailabilityStatus, string> = {
  CONFIRMED: "text-emerald-700",
  PENDING: "text-zinc-600",
  DECLINED: "text-rose-700",
};

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function LineupBuilder() {
  const { players, currentLineup, selections, isReady, selectedCount, updateSelection, saveLineup, clearLineup } =
    useCurrentLineup();
  const [title, setTitle] = useState(currentLineup?.title ?? "Pelada da semana");
  const [matchDate, setMatchDate] = useState(currentLineup?.matchDate ?? todayDate());
  const [message, setMessage] = useState<string | null>(null);

  const sortedPlayers = useMemo(() => sortPlayersForLineup(players), [players]);

  const selectionByPlayer = useMemo(() => new Map(selections.map((selection) => [selection.playerId, selection])), [selections]);

  function handleSave() {
    saveLineup(title, matchDate);
    setMessage("Escalacao do dia salva com sucesso.");
  }

  function handleClear() {
    if (!window.confirm("Deseja limpar a escalacao atual?")) {
      return;
    }

    clearLineup();
    setMessage("Escalacao atual removida.");
  }

  if (!isReady) {
    return <div className="rounded-[2rem] border border-zinc-200 bg-white p-8 text-sm text-zinc-500">Carregando escalacao...</div>;
  }

  if (players.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-zinc-300 bg-white/80 p-10 text-center">
        <p className="text-lg font-semibold text-zinc-900">Cadastre jogadores primeiro</p>
        <p className="mt-2 text-sm text-zinc-600">A escalacao do dia depende do elenco salvo no navegador.</p>
        <Link href="/jogadores/novo" className="mt-6 inline-flex rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white">
          Cadastrar jogador
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] border border-sky-200 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_32%),linear-gradient(135deg,#f0f9ff_0%,#f8fafc_100%)] p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">Escalacao do dia</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">Selecione quem vai para a partida</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-zinc-600 sm:text-base">
          Marque os confirmados, deixe pendentes quando necessario e salve a lista base para o sorteio inteligente.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr,1.4fr]">
        <div className="space-y-5 rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="grid gap-4">
            <label className="space-y-2">
              <span className="text-sm font-medium text-zinc-700">Titulo da pelada</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-sky-500 focus:bg-white"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-zinc-700">Data da partida</span>
              <input
                type="date"
                value={matchDate}
                onChange={(event) => setMatchDate(event.target.value)}
                className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-sky-500 focus:bg-white"
              />
            </label>
          </div>

          <div className="grid gap-3 rounded-[1.5rem] bg-zinc-50 p-5 text-sm text-zinc-700">
            <div className="flex items-center justify-between gap-4">
              <span>Selecionados</span>
              <strong className="text-zinc-950">{selectedCount}</strong>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>Total de jogadores</span>
              <strong className="text-zinc-950">{players.length}</strong>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>Escalacao salva</span>
              <strong className="text-zinc-950">{currentLineup ? "Sim" : "Nao"}</strong>
            </div>
          </div>

          {message ? <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex rounded-full bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700"
            >
              Salvar escalacao
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex rounded-full border border-zinc-300 px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:border-zinc-400"
            >
              Limpar atual
            </button>
            <Link
              href="/sorteio"
              className="inline-flex rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-600"
            >
              Ir para sorteio
            </Link>
          </div>
        </div>

        <div className="grid gap-4">
          {sortedPlayers.map((player) => {
            const selection = selectionByPlayer.get(player.id);

            if (!selection) {
              return null;
            }

            return (
              <article key={player.id} className="rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-zinc-950">{player.nickname}</h2>
                    <p className="mt-1 text-sm text-zinc-500">
                      {positionLabels[player.positions.primary]} • Forca {player.strength.overallStrength.toFixed(2)}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[30rem]">
                    <label className="space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Status</span>
                      <select
                        value={selection.availability}
                        onChange={(event) =>
                          updateSelection(player.id, {
                            availability: event.target.value as AvailabilityStatus,
                            lockedForDraw: event.target.value === AvailabilityStatus.CONFIRMED,
                          })
                        }
                        className={`w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-sm outline-none focus:border-sky-500 focus:bg-white ${availabilityTextClassName[selection.availability]}`}
                      >
                        {(Object.keys(availabilityLabels) as AvailabilityStatus[]).map((availability) => (
                          <option key={availability} value={availability}>
                            {availabilityLabels[availability]}
                          </option>
                        ))}
                      </select>
                      <p className={`text-xs font-semibold ${availabilityTextClassName[selection.availability]}`}>
                        {availabilityLabels[selection.availability]}
                      </p>
                    </label>

                    <label className="space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Posicao preferida</span>
                      <select
                        value={selection.preferredPosition ?? player.positions.primary}
                        onChange={(event) => updateSelection(player.id, { preferredPosition: event.target.value as Position })}
                        className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:bg-white"
                      >
                        {[player.positions.primary, ...player.positions.secondary].map((position) => (
                          <option key={position} value={position}>
                            {positionLabels[position]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Observacao</span>
                      <input
                        value={selection.note ?? ""}
                        onChange={(event) => updateSelection(player.id, { note: event.target.value })}
                        placeholder="Opcional"
                        className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:bg-white"
                      />
                    </label>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
