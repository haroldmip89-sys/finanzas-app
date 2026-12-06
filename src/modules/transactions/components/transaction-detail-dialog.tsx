"use client";

import { DetailDialog } from "@/components/shared/detail-dialog";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import { CategoryIcon } from "@/modules/categories/components/category-icon";

import {
  DETAIL_ACTIONS,
  DETAIL_LABELS,
  TRANSACTION_DETAIL_TITLE,
  TRANSACTION_TYPE_LABELS,
} from "../constants/transaction-detail";
import type { TransactionListItem } from "../types/transaction.types";

type TransactionDetailDialogProps = {
  /** The transaction being looked at; null keeps the dialog closed. */
  transaction: TransactionListItem | null;
  onClose: () => void;
  onEdit: (transaction: TransactionListItem) => void;
  onDelete: (transaction: TransactionListItem) => void;
};

/** Everything stored about one transaction, with the same edit and delete rules as its menu. */
export function TransactionDetailDialog({
  transaction,
  onClose,
  onEdit,
  onDelete,
}: TransactionDetailDialogProps) {
  if (!transaction) {
    return <DetailDialog open={false} onClose={onClose} title={TRANSACTION_DETAIL_TITLE} rows={[]} />;
  }

  const expense = transaction.type === "expense";
  const typeLabel = transaction.isAdjustment
    ? TRANSACTION_TYPE_LABELS.adjustment
    : TRANSACTION_TYPE_LABELS[transaction.type];

  return (
    <DetailDialog
      open
      onClose={onClose}
      title={TRANSACTION_DETAIL_TITLE}
      rows={[
        { label: DETAIL_LABELS.type, value: typeLabel },
        {
          label: DETAIL_LABELS.amount,
          value: (
            <span className={expense ? undefined : "text-income"}>
              {expense ? "−" : "+"}
              {formatPen(transaction.amountCents)}
            </span>
          ),
        },
        {
          label: DETAIL_LABELS.category,
          value: (
            <span className="inline-flex items-center gap-2">
              <CategoryIcon iconKey={transaction.categoryIcon} className="size-4 text-primary" />
              {transaction.categoryName}
            </span>
          ),
        },
        { label: DETAIL_LABELS.account, value: transaction.accountName },
        { label: DETAIL_LABELS.date, value: formatDate(transaction.date) },
      ]}
      note={transaction.note}
      actions={
        <>
          {/* A balance adjustment cannot be edited: it is deleted and calibrated again. */}
          {!transaction.isAdjustment && (
            <Button type="button" variant="outline" onClick={() => onEdit(transaction)}>
              {DETAIL_ACTIONS.edit}
            </Button>
          )}
          <Button type="button" variant="destructive" onClick={() => onDelete(transaction)}>
            {DETAIL_ACTIONS.delete}
          </Button>
        </>
      }
    />
  );
}
