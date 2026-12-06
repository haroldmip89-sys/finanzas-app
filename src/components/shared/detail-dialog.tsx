"use client";

import type { ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type DetailRow = { label: string; value: ReactNode };

type DetailDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  rows: DetailRow[];
  /** Free text shown below the rows; omitted when empty. */
  note?: string | null;
  noteLabel?: string;
  /** Buttons of the footer (edit, delete...). */
  actions?: ReactNode;
  /** Extra content below the note (e.g. a history list). */
  children?: ReactNode;
};

/** Read-only sheet with the data of one record: bottom sheet on mobile, dialog from 640 px. */
export function DetailDialog({
  open,
  onClose,
  title,
  description,
  rows,
  note,
  noteLabel = "Comentario",
  actions,
  children,
}: DetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent sheet>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={description ? undefined : "sr-only"}>
            {description ?? title}
          </DialogDescription>
        </DialogHeader>

        <dl className="divide-y divide-border rounded-2xl border border-border px-4">
          {rows.map((row) => (
            <div key={row.label} className="flex min-h-12 items-center justify-between gap-4 py-2 text-[15px]">
              <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
              <dd className="min-w-0 text-right font-semibold break-words">{row.value}</dd>
            </div>
          ))}
        </dl>

        {note && (
          <div className="space-y-1 rounded-2xl bg-background p-4">
            <p className="text-[13px] font-semibold text-muted-foreground">{noteLabel}</p>
            <p className="text-[15px] whitespace-pre-wrap break-words">{note}</p>
          </div>
        )}

        {children}

        {actions && <DialogFooter>{actions}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}
