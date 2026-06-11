import Link from "next/link";
import { PlayersList } from "./PlayersList";

export function PlayersListView() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-emerald-200 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.26),_transparent_38%),linear-gradient(135deg,#f7fee7_0%,#ecfeff_100%)] p-8 shadow-sm sm:p-10">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-800">Sorteador Inteligente</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">Cadastro de jogadores</h1>
          <p className="mt-4 text-sm leading-7 text-zinc-700 sm:text-base">
            Gerencie os atletas da pelada com dados consistentes, posicoes padronizadas e persistencia local isolada da interface.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/jogadores/novo" className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700">
            Novo jogador
          </Link>
          <Link href="/escalacao" className="rounded-full border border-sky-300 bg-white px-5 py-3 text-sm font-semibold text-sky-700 transition hover:border-sky-500 hover:text-sky-900">
            Escalacao do dia
          </Link>
        </div>
      </section>

      <PlayersList />
    </div>
  );
}
