import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The bar fixed at the bottom of a sheet with its totals and its save button.
 * It cancels the padding of the sheet so it reaches its edges, and leaves room
 * for the phone's bottom inset.
 */
export function StickyTotalsBar({ children }: { children: ReactNode }) {
  return (
    <div
      className={cn(
        "sticky bottom-0 -mx-5 -mb-5 space-y-3 border-t border-border bg-popover p-5 sm:-mx-6 sm:-mb-6 sm:p-6",
        "pb-[calc(1.25rem+env(safe-area-inset-bottom))]",
      )}
    >
      {children}
    </div>
  );
}
