"use client";

import Link from "next/link";
import { MAIN_NAV_ITEMS, isNavigationItemActive } from "./navigation.config";

interface AppNavigationProps {
  readonly pathname: string;
  readonly mobile?: boolean;
  readonly onNavigate?: () => void;
}

export function AppNavigation({ pathname, mobile = false, onNavigate }: AppNavigationProps) {
  const baseClassName = mobile
    ? "flex flex-col gap-2"
    : "hidden items-center gap-2 md:flex";

  return (
    <nav aria-label="Navegacao principal" className={baseClassName}>
      {MAIN_NAV_ITEMS.map((item) => {
        const isActive = isNavigationItemActive(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              isActive
                ? "bg-slate-950 text-white"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}