import {
  ChartNoAxesColumn,
  LayoutDashboard,
  PiggyBank,
  Receipt,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Other routes that also mark this destination as active. */
  matches?: string[];
};

// Cada spec agrega aquí su destino cuando exista.
export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
  { href: "/transactions", label: "Movimientos", icon: Receipt, matches: ["/transfers"] },
  { href: "/accounts", label: "Ahorros", icon: PiggyBank, matches: ["/goals"] },
  { href: "/analysis", label: "Análisis", icon: ChartNoAxesColumn },
];

// Ajustes: quinta posición de la barra inferior y pie del menú lateral.
export const settingsItem: NavItem = {
  href: "/settings",
  label: "Ajustes",
  icon: Settings,
  matches: ["/categories", "/avoided", "/mindful", "/weekly", "/guide"],
};

// Barra inferior (móvil): Presupuestos se alcanza desde Inicio y el menú lateral.
export const bottomNavItems: NavItem[] = [navItems[0], navItems[1], navItems[2], settingsItem];

export function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** True when the route is the item's own or one of its extra routes. */
export function isItemActive(
  pathname: string,
  item: { href: string; matches?: string[] },
): boolean {
  return [item.href, ...(item.matches ?? [])].some((href) => isActive(pathname, href));
}

export type NavDirection = "forward" | "back" | "same";

/** Destinations in the order the menu shows them: the page slides the way the user moves along it. */
const destinations: NavItem[] = [...navItems, settingsItem];

function destinationIndex(pathname: string): number {
  return destinations.findIndex((item) => isItemActive(pathname, item));
}

/**
 * Which way to slide when moving between two routes: forward (to the right in
 * the menu), back, or "same" (within one destination, or a route outside the menu).
 */
export function navDirection(from: string, to: string): NavDirection {
  const a = destinationIndex(from);
  const b = destinationIndex(to);
  if (a === -1 || b === -1 || a === b) return "same";
  return b > a ? "forward" : "back";
}
