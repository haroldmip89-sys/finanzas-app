"use client";

import { Mascot } from "@/components/shared/mascot";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import { cn } from "@/lib/utils";

import { KIND_TEXTS } from "../constants/piggy";
import { usePiggyMovements } from "../hooks/use-piggy";

/** The latest movements of the virtual piggy bank: what was set apart and what was released. */
export function PiggyMovementsList() {
  const { movements, isLoading } = usePiggyMovements();

  return (
    <section aria-labelledby="piggy-movements-title" className="max-w-xl space-y-3">
      <h2 id="piggy-movements-title" className="text-lg font-semibold">
        {KIND_TEXTS.movementsTitle}
      </h2>
      {isLoading ? (
        <Skeleton className="h-24 rounded-2xl" />
      ) : movements.length === 0 ? (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
          <Mascot pose="sleeping" size={48} />
          <p className="text-sm text-muted-foreground">{KIND_TEXTS.movementsEmpty}</p>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {movements.map((m) => (
            <li key={m.id} className="flex min-w-0 items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold">{m.kind === "reserve" ? KIND_TEXTS.reserved : KIND_TEXTS.released}</p>
                <p className="truncate text-[13px] text-muted-foreground">
                  {formatDate(m.date)}
                  {m.fromClosing ? ` · ${KIND_TEXTS.fromClosing}` : ""}
                </p>
              </div>
              <p className={cn("shrink-0 text-[15px] font-bold tabular-nums", m.kind === "reserve" ? "text-income" : "text-foreground")}>
                {m.kind === "reserve" ? "+" : "−"}
                {formatPen(m.amountCents)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
