import { addDays, formatDate, todayInLima } from "@/lib/dates";
import { formatPen } from "@/lib/money";

import { DAY_LABELS } from "./constants/transaction-groups";
import type { TransactionListItem } from "./types/transaction.types";

export type DayGroup = {
  /** "YYYY-MM-DD" of the day. */
  date: string;
  /** "Hoy", "Ayer" or the date in words. */
  label: string;
  /** Income minus expenses of the day; balance adjustments are not counted. */
  netCents: number;
  items: TransactionListItem[];
};

function dayLabel(date: string, today: string): string {
  if (date === today) return DAY_LABELS.today;
  if (date === addDays(today, -1)) return DAY_LABELS.yesterday;
  return formatDate(date);
}

function netOf(items: TransactionListItem[]): number {
  return items.reduce((sum, item) => {
    if (item.isAdjustment) return sum;
    return item.type === "income" ? sum + item.amountCents : sum - item.amountCents;
  }, 0);
}

/**
 * Groups a list already sorted by date (newest first) into days, keeping the
 * order. Transfers are not transactions, so they never appear here.
 */
export function groupByDay(items: TransactionListItem[], now: Date = new Date()): DayGroup[] {
  const today = todayInLima(now);
  const groups: { date: string; items: TransactionListItem[] }[] = [];

  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.date === item.date) last.items.push(item);
    else groups.push({ date: item.date, items: [item] });
  }

  return groups.map((group) => ({
    date: group.date,
    label: dayLabel(group.date, today),
    netCents: netOf(group.items),
    items: group.items,
  }));
}

/** An amount with a minus sign when it is negative: "−S/ 25.00". */
export function signedPen(cents: number): string {
  return cents < 0 ? `−${formatPen(-cents)}` : formatPen(cents);
}
