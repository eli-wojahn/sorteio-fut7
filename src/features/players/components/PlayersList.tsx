"use client";

import Link from "next/link";
import { useMemo } from "react";
import { positionLabels } from "../../../core/domain/positionLabels";
import { usePlayers } from "../hooks/usePlayers";

function formatDominantFoot(value: string): string {
  return value === "RIGHT" ? "Direito" : value === "LEFT" ? "Esquerdo" : "Ambidestro";
}

export function PlayersList() {
  const { players, isReady, deletePlayer } = usePlayers();

  const orderedPlayers = useMemo(
    () => [...players].sort((left, right) => left.nickname.localeCompare(right.nickname, "pt-BR")),
    [players],
  );

  const handleDelete = (id: string, nickname: string) => {
    if (!window.confirm(`Deseja realmente remover ${nickname}?`)) {
      return;
    }

    deletePlayer(id);
  };

  if (!isReady) {
    return <div className="rounded-[2rem] border border-zinc-200 bg-white p-8 text-sm text-zinc-500">Carregando jogadores...</div>;
  }

  if (orderedPlayers.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-zinc-300 bg-white/80 p-10 text-center">
        <p className="text-lg font-semibold text-zinc-900">Nenhum jogador cadastrado</p>
        <p className="mt-2 text-sm text-zinc-600">Comece cadastrando o primeiro jogador para montar a pelada.</p>
        <Link
          href="/jogadores/novo"
          className="mt-6 inline-flex rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Novo jogador
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {orderedPlayers.map((player) => (
        <article key={player.id} className="rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-emerald-200 hover:shadow-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-zinc-900">{player.nickname}</h2>
              <p className="mt-1 text-sm text-zinc-500">
                {player.age} anos • {player.weight} kg
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              {positionLabels[player.positions.primary]}
            </span>
          </div>

          <dl className="mt-6 space-y-3 text-sm text-zinc-600">
            <div className="flex items-center justify-between gap-4">
              <dt>Pe dominante</dt>
              <dd className="font-medium text-zinc-900">{formatDominantFoot(player.dominantFoot)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt>Posicoes extras</dt>
              <dd className="max-w-[65%] text-right font-medium text-zinc-900">
                {player.positions.secondary.length > 0
                  ? player.positions.secondary.map((position) => positionLabels[position]).join(", ")
                  : "Sem adicionais"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt>Forca atual</dt>
              <dd className="font-medium text-zinc-900">{player.strength.overallStrength.toFixed(2)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/jogadores/${player.id}`}
              className="inline-flex rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-emerald-300 hover:text-emerald-700"
            >
              Editar
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(player.id, player.nickname)}
              className="inline-flex rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
            >
              Excluir
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
