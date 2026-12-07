import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The bar fixed at the bottom of a sheet with its totals and its save button.
 *
 * The sheet has padding, and a sticky element stops at the edge of that padding:
 * the offsets below (the padding of the sheet, with the phone's bottom inset) push
 * the bar down to the real bottom edge of the sheet, so nothing shows under it.
 * It also cancels the side padding to reach the edges, has a solid background and a
 * small shadow on top that passes through the colours of the brand (`fx-bar-glow`).
 */
export function StickyTotalsBar({ children }: { children: ReactNode }) {
  return (
    <div
      className={cn(
        "sticky z-10 -mx-5 space-y-3 border-t border-primary/40 bg-popover p-5 sm:-mx-6 sm:p-6",
        // Bottom edge: mobile sheet padding (1rem + inset), desktop dialog padding (1.5rem).
        "-bottom-[calc(1rem+env(safe-area-inset-bottom))] -mb-[calc(1rem+env(safe-area-inset-bottom))] sm:-bottom-6 sm:-mb-6",
        "pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6",
        // A small shadow on top whose colours slowly change, like the border of the cards.
        "fx-bar-glow",
      )}
    >
      {children}
    </div>
  );
}
