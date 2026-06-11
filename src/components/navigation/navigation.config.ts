export interface NavigationItem {
  readonly label: string;
  readonly href: string;
}

export interface NavigationBackAction {
  readonly href: string;
  readonly label: string;
}

export const MAIN_NAV_ITEMS: readonly NavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "Jogadores", href: "/jogadores" },
  { label: "Escalacao", href: "/escalacao" },
  { label: "Sorteio", href: "/sorteio" },
  { label: "Dashboard", href: "/dashboard" },
];

export function isNavigationItemActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function resolveBackAction(pathname: string): NavigationBackAction | null {
  if (pathname === "/jogadores/novo") {
    return {
      href: "/jogadores",
      label: "Voltar para jogadores",
    };
  }

  if (pathname.startsWith("/jogadores/") && pathname !== "/jogadores") {
    return {
      href: "/jogadores",
      label: "Voltar para jogadores",
    };
  }

  return null;
}