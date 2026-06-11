import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Dashboard | Sorteador Inteligente",
  description: "Atalhos principais para acompanhar o fluxo de cadastro, escalacao e sorteio.",
};

const quickLinks = [
  {
    title: "Jogadores",
    description: "Cadastre e mantenha o elenco atualizado.",
    href: "/jogadores",
    className: "border-emerald-200 bg-emerald-50/60 text-emerald-900",
  },
  {
    title: "Escalacao",
    description: "Defina os confirmados da partida.",
    href: "/escalacao",
    className: "border-sky-200 bg-sky-50/60 text-sky-900",
  },
  {
    title: "Sorteio",
    description: "Gere dois times equilibrados.",
    href: "/sorteio",
    className: "border-amber-200 bg-amber-50/60 text-amber-900",
  },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] border border-violet-200 bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.16),_transparent_36%),linear-gradient(135deg,#faf5ff_0%,#f8fafc_100%)] p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-violet-700">Dashboard</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">Acesso rapido da pelada</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-zinc-600 sm:text-base">
          Use este painel para navegar entre as areas principais e manter o fluxo da rodada organizado.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {quickLinks.map((link) => (
          <article key={link.href} className={`rounded-[1.75rem] border p-6 shadow-sm ${link.className}`}>
            <h2 className="text-xl font-semibold">{link.title}</h2>
            <p className="mt-2 text-sm opacity-80">{link.description}</p>
            <Link
              href={link.href}
              className="mt-5 inline-flex rounded-full border border-current px-4 py-2 text-sm font-semibold transition hover:bg-white/70"
            >
              Abrir
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}