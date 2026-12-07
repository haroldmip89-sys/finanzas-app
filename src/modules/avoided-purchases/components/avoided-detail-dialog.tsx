"use client";

import { DetailDialog } from "@/components/shared/detail-dialog";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";

import {
  AVOIDED_DETAIL_ACTIONS,
  AVOIDED_DETAIL_LABELS,
  AVOIDED_DETAIL_TITLE,
  AVOIDED_NO_VALUE,
  AVOIDED_STATUS_LABELS,
} from "../constants/avoided-detail";
import { reasonLabel } from "../constants/avoided-reasons";
import type { AvoidedItem } from "../types/avoided.types";

type AvoidedDetailDialogProps = {
  /** The purchase being looked at; null keeps the dialog closed. */
  item: AvoidedItem | null;
  onClose: () => void;
  onEdit: (item: AvoidedItem) => void;
  onMarkAvoided: (item: AvoidedItem) => void;
  onDelete: (item: AvoidedItem) => void;
};

/** Everything stored about one avoided purchase, with the same actions as its menu. */
export function AvoidedDetailDialog({ item, onClose, onEdit, onMarkAvoided, onDelete }: AvoidedDetailDialogProps) {
  if (!item) {
    return <DetailDialog open={false} onClose={onClose} title={AVOIDED_DETAIL_TITLE} rows={[]} />;
  }

  return (
    <DetailDialog
      open
      onClose={onClose}
      title={AVOIDED_DETAIL_TITLE}
      rows={[
        { label: AVOIDED_DETAIL_LABELS.status, value: AVOIDED_STATUS_LABELS[item.status] },
        { label: AVOIDED_DETAIL_LABELS.amount, value: formatPen(item.amountCents) },
        { label: AVOIDED_DETAIL_LABELS.category, value: item.categoryName ?? AVOIDED_NO_VALUE },
        { label: AVOIDED_DETAIL_LABELS.reason, value: reasonLabel(item.reason) ?? AVOIDED_NO_VALUE },
        { label: AVOIDED_DETAIL_LABELS.date, value: formatDate(item.date) },
      ]}
      note={item.note}
      actions={
        <>
          {item.status === "postponed" && (
            <Button type="button" onClick={() => onMarkAvoided(item)}>
              {AVOIDED_DETAIL_ACTIONS.markAvoided}
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => onEdit(item)}>
            {AVOIDED_DETAIL_ACTIONS.edit}
          </Button>
          <Button type="button" variant="destructive" onClick={() => onDelete(item)}>
            {AVOIDED_DETAIL_ACTIONS.delete}
          </Button>
        </>
      }
    />
  );
}
