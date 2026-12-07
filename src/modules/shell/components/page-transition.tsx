"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { navDirection, type NavDirection } from "../nav-items";

type State = { path: string; direction: NavDirection | null };

/**
 * Slides the new page in from the side the menu destination lies on (and
 * fades it within one destination). The first load does not animate.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [state, setState] = useState<State>({ path: pathname, direction: null });

  // The direction is worked out when the route changes, before the new page is drawn.
  if (state.path !== pathname) {
    setState({ path: pathname, direction: navDirection(state.path, pathname) });
  }

  return (
    <div
      key={pathname}
      className={cn(
        state.direction === "forward" && "fx-page-right",
        state.direction === "back" && "fx-page-left",
        state.direction === "same" && "fx-page-fade",
      )}
    >
      {children}
    </div>
  );
}
