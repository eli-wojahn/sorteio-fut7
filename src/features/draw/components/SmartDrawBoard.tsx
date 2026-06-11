"use client";

import Link from "next/link";
import { useMemo } from "react";
import { DominantFoot } from "../../../core/domain/football-domain";
import { positionLabels } from "../../../core/domain/positionLabels";
import { sortByPositionHierarchy } from "../../../core/domain/sortByPositionHierarchy";
import { useSmartDraw } from "../hooks/useSmartDraw";
import type { ExclusionReason } from "../utils/drawPreparation";

const footLabels: Record<DominantFoot, string> = {
  RIGHT: "Direito",
  LEFT: "Esquerdo",
  BOTH: "Ambidestro",
};

const exclusionReasonLabels: Record<ExclusionReason, string> = {
  NO_LINEUP: "Sem escalacao salva",
  NOT_IN_LINEUP: "Nao esta na escalacao",
  PENDING_CONFIRMATION: "Aguardando confirmacao",
  DECLINED: "Marcado como fora",
};

export function SmartDrawBoard() {
  const { isReady, canDraw, confirmedCount, preparation, lastDraw, runDraw, clearDraw } = useSmartDraw();
  const displayTeams = useMemo(
    () => [
      {
        title: "Team A",
        strength: lastDraw?.result.teamAStrength ?? 0,
        players: sortByPositionHierarchy(
          lastDraw?.teamAPlayers ?? [],
          (player) => player.position,
          (player) => player.name,
        ),
        accent: "emerald" as const,
      },
      {
        title: "Team B",
        strength: lastDraw?.result.teamBStrength ?? 0,
        players: sortByPositionHierarchy(
          lastDraw?.teamBPlayers ?? [],
          (player) => player.position,
          (player) => player.name,
        ),
        accent: "sky" as const,
      },
    ],
    [lastDraw],
  );

  if (!isReady) {
    return <div className="rounded-[2rem] border border-zinc-200 bg-white p-8 text-sm text-zinc-500">Carregando sorteio...</div>;
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] border border-amber-200 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.18),_transparent_32%),linear-gradient(135deg,#fffbeb_0%,#fafaf9_100%)] p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-700">Sorteio inteligente</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">Gerar dois times equilibrados</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-zinc-600 sm:text-base">
          O algoritmo consome a escalacao salva, usa os jogadores confirmados e busca minimizar a diferenca de forca entre os times.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr,1.4fr]">
        <aside className="space-y-5 rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="grid gap-3 rounded-[1.5rem] bg-zinc-50 p-5 text-sm text-zinc-700">
            <div className="flex items-center justify-between gap-4">
              <span>Confirmados na escalacao</span>
              <strong className="text-zinc-950">{confirmedCount}</strong>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>Pronto para sortear</span>
              <strong className="text-zinc-950">{canDraw ? "Sim" : "Nao"}</strong>
            </div>
            {lastDraw ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <span>Diferenca final</span>
                  <strong className="text-zinc-950">{lastDraw.result.difference.toFixed(2)}</strong>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Forca Team A</span>
                  <strong className="text-zinc-950">{lastDraw.result.teamAStrength.toFixed(2)}</strong>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Forca Team B</span>
                  <strong className="text-zinc-950">{lastDraw.result.teamBStrength.toFixed(2)}</strong>
                </div>
              </>
            ) : null}
          </div>

          {lastDraw?.lineupTitle ? (
            <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
              <p className="font-semibold text-zinc-950">Base do sorteio</p>
              <p className="mt-2">{lastDraw.lineupTitle}</p>
              {lastDraw.matchDate ? <p className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">{lastDraw.matchDate}</p> : null}
            </div>
          ) : null}

          <div className="space-y-4 rounded-[1.5rem] border border-zinc-200 bg-white p-4">
            <div>
              <p className="text-sm font-semibold text-zinc-950">Entram no sorteio</p>
              <p className="mt-1 text-xs text-zinc-500">Confirmados na escalacao ({preparation.eligiblePlayers.length})</p>
              <div className="mt-3 grid gap-2">
                {preparation.eligiblePlayers.length === 0 ? (
                  <p className="text-xs text-zinc-500">Nenhum jogador confirmado no momento.</p>
                ) : (
                  preparation.eligiblePlayers.slice(0, 6).map((player) => (
                    <div key={player.id} className="flex items-center justify-between gap-3 rounded-xl bg-zinc-50 px-3 py-2">
                      <p className="text-xs font-medium text-zinc-700">{player.name}</p>
                      <span className="text-[11px] text-zinc-500">{positionLabels[player.position]}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-zinc-950">Fora do sorteio</p>
              <p className="mt-1 text-xs text-zinc-500">Excluidos por status/regra ({preparation.excludedPlayers.length})</p>
              <div className="mt-3 grid gap-2">
                {preparation.excludedPlayers.length === 0 ? (
                  <p className="text-xs text-zinc-500">Todos os jogadores estao aptos para sortear.</p>
                ) : (
                  preparation.excludedPlayers.slice(0, 6).map(({ player, reason }) => (
                    <div key={player.id} className="rounded-xl bg-zinc-50 px-3 py-2">
                      <p className="text-xs font-medium text-zinc-700">{player.name}</p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">{exclusionReasonLabels[reason]}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => runDraw()}
              disabled={!canDraw}
              className="inline-flex rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-amber-200"
            >
              Sortear times
            </button>
            <button
              type="button"
              onClick={clearDraw}
              className="inline-flex rounded-full border border-zinc-300 px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:border-zinc-400"
            >
              Limpar resultado
            </button>
          </div>

          {!canDraw ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Salve uma escalacao com pelo menos dois jogadores confirmados antes de executar o sorteio.
            </div>
          ) : null}

          <div className="mt-1 flex flex-col gap-2">
            <Link href="/escalacao" className="inline-flex text-sm font-medium text-sky-700 hover:text-sky-900">
              Ajustar escalacao do dia
            </Link>

            <Link href="/sorteio/tatico" className="inline-flex text-sm font-medium text-emerald-700 hover:text-emerald-900">
              Abrir visualizacao tatica
            </Link>
          </div>
        </aside>

        <div className="grid gap-6 lg:grid-cols-2">
          {displayTeams.map((team) => (
            <section key={team.title} className="rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-zinc-950">{team.title}</h2>
                  <p className="mt-1 text-sm text-zinc-500">Forca total {team.strength.toFixed(2)}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    team.accent === "emerald" ? "bg-emerald-50 text-emerald-700" : "bg-sky-50 text-sky-700"
                  }`}
                >
                  {team.players.length} jogadores
                </span>
              </div>

              {team.players.length === 0 ? (
                <p className="mt-6 text-sm text-zinc-500">Execute o sorteio para visualizar os jogadores deste time.</p>
              ) : (
                <div className="mt-6 grid gap-3">
                  {team.players.map((player) => (
                    <article key={player.id} className="rounded-[1.5rem] bg-zinc-50 px-4 py-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-zinc-950">{player.name}</h3>
                            {player.lockedForDraw ? (
                              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-800">
                                Travado
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-sm text-zinc-500">
                            {positionLabels[player.position]} • {footLabels[player.dominantFoot]}
                          </p>
                          {player.lineupNote ? <p className="mt-2 text-xs text-zinc-500">Obs: {player.lineupNote}</p> : null}
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-zinc-950">{player.totalStrength.toFixed(2)}</p>
                          <p className="mt-1 text-xs text-zinc-500">
                            {player.secondaryPositions.length > 0
                              ? `Extras: ${player.secondaryPositions.map((position) => positionLabels[position]).join(", ")}`
                              : "Sem extras"}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
