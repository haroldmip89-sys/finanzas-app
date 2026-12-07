import type { DayGroup } from "../transactions-grouping";
import { signedPen } from "../transactions-grouping";
import type { TransactionListItem } from "../types/transaction.types";
import { TransactionRow } from "./transaction-row";

type TransactionDayListProps = {
  groups: DayGroup[];
  busy?: boolean;
  /** Without these the rows only show: no menu and no detail (used for the examples of the welcome page). */
  onEdit?: (transaction: TransactionListItem) => void;
  onDelete?: (transaction: TransactionListItem) => void;
  onSelect?: (transaction: TransactionListItem) => void;
};

/** The movements grouped by day, each day with its name and its net total. */
export function TransactionDayList({ groups, busy, onEdit, onDelete, onSelect }: TransactionDayListProps) {
  return (
    <div className="space-y-5" aria-busy={busy}>
      {groups.map((group) => (
        <section key={group.date} aria-label={group.label} className="space-y-2">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2 className="text-[15px] font-semibold">{group.label}</h2>
            <span className="text-[13px] font-semibold text-muted-foreground tabular-nums">
              {signedPen(group.netCents)}
            </span>
          </div>
          <ul className="space-y-3">
            {group.items.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                onEdit={onEdit}
                onDelete={onDelete}
                onSelect={onSelect}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
