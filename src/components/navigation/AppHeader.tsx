"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { AppNavigation } from "./AppNavigation";
import { NavigationActions } from "./NavigationActions";
import { resolveBackAction } from "./navigation.config";

export function AppHeader() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const backAction = useMemo(() => resolveBackAction(pathname), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto w-full max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-sm font-bold text-white">ST</span>
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-800">Sorteador Times</span>
          </Link>

          <AppNavigation pathname={pathname} />

          <div className="flex items-center gap-2">
            <Link
              href="/sorteio/tatico"
              className="inline-flex items-center justify-center rounded-full border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-800 transition hover:border-emerald-400 hover:bg-emerald-100"
            >
              Campo tatico
            </Link>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((current) => !current)}
              className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-700 transition hover:border-zinc-400 md:hidden"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-primary-navigation"
            >
              Menu
            </button>
          </div>
        </div>

        {isMobileMenuOpen ? (
          <div id="mobile-primary-navigation" className="mt-3 border-t border-zinc-200 pt-3 md:hidden">
            <AppNavigation pathname={pathname} mobile onNavigate={() => setIsMobileMenuOpen(false)} />
          </div>
        ) : null}

        <NavigationActions backHref={backAction?.href} backLabel={backAction?.label} />
      </div>
    </header>
  );
}