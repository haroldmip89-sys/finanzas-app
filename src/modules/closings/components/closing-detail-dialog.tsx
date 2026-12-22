"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DetailDialog } from "@/components/shared/detail-dialog";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import { useAccounts } from "@/modules/accounts/hooks/use-accounts";

import { CLOSING_TEXTS } from "../constants/closings";
import { useUndoClosingFlow } from "../hooks/use-undo-closing-flow";
import type { ClosingItem } from "../types/closing.types";

type ClosingDetailDialogProps = {
  /** The closing being looked at; null keeps the dialog closed. */
  closing: ClosingItem | null;
  /** Only the last closing can be undone. */
  canUndo: boolean;
  onClose: () => void;
};

function signedPen(cents: number): string {
  return cents < 0 ? `−${formatPen(-cents)}` : formatPen(cents);
}

/** Everything saved about one closing, with the way to undo it when it is the last one. */
export function ClosingDetailDialog({ closing, canUndo, onClose }: ClosingDetailDialogProps) {
  const accounts = useAccounts(true);
  const flow = useUndoClosingFlow({ onDone: onClose });
  const nameOf = (id: string | null) => accounts.data?.find((a) => a.id === id)?.name ?? "—";

  if (!closing) {
    return <DetailDialog open={false} onClose={onClose} title={CLOSING_TEXTS.detailTitle} rows={[]} />;
  }
  const reverted = closing.revertedAt !== null;

  return (
    <>
      <DetailDialog
        open
        onClose={onClose}
        title={CLOSING_TEXTS.detailTitle}
        rows={[
          { label: CLOSING_TEXTS.period, value: `${formatDate(closing.periodFrom)} a ${formatDate(closing.periodTo)}` },
          { label: CLOSING_TEXTS.status, value: reverted ? CLOSING_TEXTS.statusReverted : CLOSING_TEXTS.statusClosed },
          { label: CLOSING_TEXTS.income, value: formatPen(closing.incomeCents) },
          { label: CLOSING_TEXTS.expense, value: formatPen(closing.expenseCents) },
          { label: CLOSING_TEXTS.balance, value: signedPen(closing.balanceCents) },
          { label: CLOSING_TEXTS.reserve, value: formatPen(closing.reservedCents) },
          { label: CLOSING_TEXTS.unreserved, value: formatPen(closing.unreservedCents) },
          ...(closing.reservedCents > 0 && closing.reservedVirtual
            ? [{ label: CLOSING_TEXTS.piggy, value: CLOSING_TEXTS.piggyVirtual }]
            : closing.reservedCents > 0
              ? [
                { label: CLOSING_TEXTS.from, value: nameOf(closing.sourceAccountId) },
                { label: CLOSING_TEXTS.piggy, value: nameOf(closing.piggyAccountId) },
              ]
              : []),
        ]}
        actions={
          canUndo && !reverted ? (
            <Button type="button" variant="outline" onClick={() => flow.ask(closing.id)}>
              {CLOSING_TEXTS.undo}
            </Button>
          ) : undefined
        }
      />
      <ConfirmDialog
        open={flow.isAsking}
        onOpenChange={(open) => !open && flow.cancel()}
        title={CLOSING_TEXTS.undoTitle}
        description={CLOSING_TEXTS.undoDescription}
        confirmLabel={CLOSING_TEXTS.undoConfirm}
        destructive
        pending={flow.isPending}
        error={flow.error}
        onConfirm={flow.confirm}
      />
    </>
  );
}
