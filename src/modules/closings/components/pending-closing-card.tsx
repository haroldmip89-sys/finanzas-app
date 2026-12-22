"use client";

import { useState } from "react";

import { Mascot } from "@/components/shared/mascot";
import { Button } from "@/components/ui/button";
import { formatDayMonth } from "@/lib/dates";
import { usePiggySettings } from "@/modules/piggy/hooks/use-piggy";

import { CLOSING_TEXTS } from "../constants/closings";
import { usePendingClosings } from "../hooks/use-closings";
import { ClosingDialog } from "./closing-dialog";

/** Inicio: a discreet card when a finished period is waiting to be closed (only with the history on). */
export function PendingClosingCard() {
  const { settings } = usePiggySettings();
  const pending = usePendingClosings(settings.closingEnabled);
  const [open, setOpen] = useState(false);

  const next = pending.data?.next;
  if (!settings.closingEnabled || !next) return null;

  return (
    <section
      aria-label={CLOSING_TEXTS.cardTitle}
      className="flex items-center gap-3 rounded-3xl border border-border bg-card p-4 text-card-foreground"
    >
      <Mascot pose={next.balanceCents > 0 ? "celebrating" : "thinking"} size={56} />
      <div className="min-w-0 flex-1 space-y-1">
        <h2 className="text-[15px] font-semibold">{CLOSING_TEXTS.cardTitle}</h2>
        <p className="text-sm text-muted-foreground">
          {formatDayMonth(next.from)} a {formatDayMonth(next.to)}
          {pending.data && pending.data.pendingCount > 1 ? ` · ${CLOSING_TEXTS.cardMore(pending.data.pendingCount - 1)}` : ""}
        </p>
        <Button type="button" size="sm" onClick={() => setOpen(true)} className="fx-shine mt-1">
          {CLOSING_TEXTS.cardButton}
        </Button>
      </div>
      <ClosingDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
