"use client";

import { Mascot } from "@/components/shared/mascot";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import { cn } from "@/lib/utils";

import { KIND_TEXTS } from "../constants/piggy";
import { usePiggyMovements } from "../hooks/use-piggy";

function MovementsList() {
  const { movements, isLoading } = usePiggyMovements();

  if (isLoading) return <Skeleton className="h-32 rounded-2xl" />;
  if (movements.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-muted p-4">
        <Mascot pose="sleeping" size={48} />
        <p className="text-sm text-muted-foreground">{KIND_TEXTS.movementsEmpty}</p>
      </div>
    );
  }

  return (
    <ul aria-label={KIND_TEXTS.movementsTitle} className="max-h-[50vh] divide-y divide-border overflow-y-auto rounded-2xl border border-border bg-card">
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
  );
}

type PiggyMovementsDialogProps = { open: boolean; onClose: () => void };

/** The latest movements of the virtual piggy bank, opened from its card. */
export function PiggyMovementsDialog({ open, onClose }: PiggyMovementsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle pose="rich">{KIND_TEXTS.movementsTitle}</DialogTitle>
          <DialogDescription>{KIND_TEXTS.movementsDescription}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so the list is read when it is asked for. */}
        <MovementsList />
      </DialogContent>
    </Dialog>
  );
}
