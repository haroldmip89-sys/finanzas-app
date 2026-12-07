import { ResourceCard, type ResourceAction } from "@/components/shared/resource-card";
import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import { cn } from "@/lib/utils";
import { getCategoryIcon } from "@/components/shared/category-icon";

import type { TransactionListItem } from "../types/transaction.types";

type TransactionRowProps = {
  transaction: TransactionListItem;
  /** Without the three handlers the row only shows (no menu, no detail). */
  onEdit?: (transaction: TransactionListItem) => void;
  onDelete?: (transaction: TransactionListItem) => void;
  /** Opens the detail of the transaction. */
  onSelect?: (transaction: TransactionListItem) => void;
};

/** Tint of the icon tile: green for an income, neutral for a balance adjustment, the brand colour for an expense. */
function iconTint(transaction: TransactionListItem): string | undefined {
  if (transaction.isAdjustment) return "bg-muted text-muted-foreground";
  if (transaction.type === "income") return "bg-income/12 text-income dark:bg-income/15";
  return undefined;
}

export function TransactionRow({ transaction, onEdit, onDelete, onSelect }: TransactionRowProps) {
  const isExpense = transaction.type === "expense";

  // Balance adjustments cannot be edited (delete it and calibrate again).
  const actions: ResourceAction[] = [
    ...(transaction.isAdjustment || !onEdit
      ? []
      : [{ label: "Editar", onSelect: () => onEdit(transaction) }]),
    ...(onDelete
      ? [{ label: "Eliminar", onSelect: () => onDelete(transaction), destructive: true }]
      : []),
  ];

  return (
    <ResourceCard
      icon={getCategoryIcon(transaction.categoryIcon)}
      title={transaction.categoryName}
      subtitle={transaction.accountName}
      iconClassName={iconTint(transaction)}
      value={
        <span className={cn(!isExpense && "text-income")}>
          {isExpense ? "−" : "+"}
          {formatPen(transaction.amountCents)}
        </span>
      }
      actions={actions}
      onSelect={onSelect ? () => onSelect(transaction) : undefined}
      selectLabel={`Ver detalle de ${transaction.categoryName} del ${formatDate(transaction.date)}`}
      menuLabel={`Acciones de ${transaction.categoryName} del ${formatDate(transaction.date)}`}
    />
  );
}
