"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMindfulSettings } from "@/modules/mindful-purchase/hooks/use-mindful-settings";

import { QUICK_ACTIONS } from "../constants/quick-actions";
import { useQuickAdd } from "../hooks/use-quick-add";

/** Big one-tap buttons for the home screen, the same ones as the "+" menu. */
export function QuickActions() {
  const { open } = useQuickAdd();
  const mindful = useMindfulSettings();
  // "Evaluar compra" only exists while the person keeps the mindful purchase feature on.
  const actions = QUICK_ACTIONS.filter((action) => action.kind !== "evaluate" || mindful.enabled);

  return (
    <section
      aria-label="Acciones rápidas"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:[grid-template-columns:repeat(auto-fit,minmax(9rem,1fr))]"
    >
      {actions.map(({ kind, label, icon: Icon, border, text, tint }) => (
        <Button
          key={kind}
          variant="outline"
          className={cn(
            "h-auto min-h-22 min-w-0 flex-col items-start justify-between gap-2.5 rounded-[18px] bg-card p-3.5 text-left text-[15px] font-semibold whitespace-normal hover:bg-muted",
            border,
            text,
          )}
          onClick={() => open(kind)}
        >
          <span className={cn("flex size-9 items-center justify-center rounded-[11px]", tint)}>
            <Icon aria-hidden="true" className="size-5" />
          </span>
          {label}
        </Button>
      ))}
    </section>
  );
}
