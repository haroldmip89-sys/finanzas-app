"use client";

import { Eye, EyeOff } from "lucide-react";

import { HIDE_BALANCE_LABEL, SHOW_BALANCE_LABEL } from "@/lib/balance-privacy";
import { cn } from "@/lib/utils";

type BalanceVisibilityToggleProps = {
  hidden: boolean;
  onToggle: () => void;
  className?: string;
};

/** Eye button that hides or shows every amount of a screen. */
export function BalanceVisibilityToggle({ hidden, onToggle, className }: BalanceVisibilityToggleProps) {
  const Icon = hidden ? EyeOff : Eye;

  return (
    <button
      type="button"
      aria-label={hidden ? SHOW_BALANCE_LABEL : HIDE_BALANCE_LABEL}
      onClick={onToggle}
      className={cn(
        "flex size-11 items-center justify-center rounded-xl text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
}
