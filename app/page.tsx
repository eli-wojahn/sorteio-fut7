"use client";

import Link from "next/link";
import { usePlayers } from "../src/features/players";

export default function Home() {
  const { players, isReady } = usePlayers();
  const hasPlayers = isReady && players.length > 0;

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(135deg,#f8fafc_0%,#ecfccb_100%)] px-4 py-12">
      <section className="w-full max-w-5xl rounded-[2.5rem] border border-white/70 bg-white/80 p-8 shadow-[0_30px_120px_rgba(15,23,42,0.12)] backdrop-blur sm:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-emerald-700">Sorteador Inteligente de Times</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
          Monte o elenco, acompanhe a forca e prepare o sorteio equilibrado.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
          A primeira feature ja esta pronta: cadastro completo de jogadores com validacao, persistencia local e edicao reutilizavel.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/jogadores"
            className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            Abrir jogadores
          </Link>
          <Link
            href="/escalacao"
            className="inline-flex items-center justify-center rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700"
          >
            Montar escalacao
          </Link>
          <Link
            href="/sorteio"
            className="inline-flex items-center justify-center rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-600"
          >
            Sortear times
          </Link>
          <Link
            href="/jogadores/novo"
            className="inline-flex items-center justify-center rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:border-emerald-500 hover:text-emerald-700"
          >
            {hasPlayers ? "Cadastrar jogador" : "Cadastrar primeiro jogador"}
          </Link>
        </div>
      </section>
    </div>
  );
}
