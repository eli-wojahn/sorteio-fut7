import Link from "next/link";
import type { ReactNode } from "react";

interface NavigationActionsProps {
  readonly backHref?: string;
  readonly backLabel?: string;
  readonly children?: ReactNode;
}

export function NavigationActions({ backHref, backLabel = "Voltar", children }: NavigationActionsProps) {
  if (!backHref && !children) {
    return null;
  }

  return (
    <div className="mt-3 flex min-h-10 items-center justify-between gap-3 border-t border-zinc-200 pt-3 md:mt-4 md:pt-4">
      <div>
        {backHref ? (
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900"
          >
            <span aria-hidden="true">&larr;</span>
            {backLabel}
          </Link>
        ) : null}
      </div>
      {children ? <div className="flex items-center gap-2">{children}</div> : null}
    </div>
  );
}