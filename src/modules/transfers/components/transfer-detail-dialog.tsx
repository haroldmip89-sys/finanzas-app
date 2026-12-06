"use client";

import { DetailDialog } from "@/components/shared/detail-dialog";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import {
  DETAIL_ACTIONS,
  DETAIL_LABELS,
  TRANSFER_DETAIL_TITLE,
} from "@/modules/transactions/constants/transaction-detail";

import type { TransferListItem } from "../types/transfer.types";

type TransferDetailDialogProps = {
  /** The transfer being looked at; null keeps the dialog closed. */
  transfer: TransferListItem | null;
  onClose: () => void;
  onEdit: (transfer: TransferListItem) => void;
  onDelete: (transfer: TransferListItem) => void;
};

/** Everything stored about one transfer, with the same edit and delete rules as its menu. */
export function TransferDetailDialog({ transfer, onClose, onEdit, onDelete }: TransferDetailDialogProps) {
  if (!transfer) {
    return <DetailDialog open={false} onClose={onClose} title={TRANSFER_DETAIL_TITLE} rows={[]} />;
  }

  return (
    <DetailDialog
      open
      onClose={onClose}
      title={TRANSFER_DETAIL_TITLE}
      rows={[
        { label: DETAIL_LABELS.from, value: transfer.fromAccountName },
        { label: DETAIL_LABELS.to, value: transfer.toAccountName },
        // Neutral amount: a transfer is neither income nor expense.
        { label: DETAIL_LABELS.amount, value: formatPen(transfer.amountCents) },
        { label: DETAIL_LABELS.date, value: formatDate(transfer.date) },
      ]}
      note={transfer.note}
      actions={
        <>
          <Button type="button" variant="outline" onClick={() => onEdit(transfer)}>
            {DETAIL_ACTIONS.edit}
          </Button>
          <Button type="button" variant="destructive" onClick={() => onDelete(transfer)}>
            {DETAIL_ACTIONS.delete}
          </Button>
        </>
      }
    />
  );
}
