import type { TransactionTotals, TransactionType } from "./types/transaction.types";

export type FilterTotal = {
  /** What the amount is, written out ("Gastos", "Ingresos" or "Balance"). */
  label: string;
  /** Income minus expense for the balance; the sum of that type otherwise. Always shown with its sign when negative. */
  cents: number;
};

export const FILTER_TOTAL_LABELS = { expense: "Gastos", income: "Ingresos", balance: "Balance" } as const;

/**
 * The one total shown next to the title of the filters: the expenses when only expenses are
 * filtered, the income when only income is, and the balance (income minus expense) otherwise.
 * It comes from the totals the list already has, so balance adjustments are left out.
 */
export function describeFilterTotal(type: TransactionType | "", totals: TransactionTotals): FilterTotal {
  if (type === "expense") return { label: FILTER_TOTAL_LABELS.expense, cents: totals.expenseCents };
  if (type === "income") return { label: FILTER_TOTAL_LABELS.income, cents: totals.incomeCents };
  return { label: FILTER_TOTAL_LABELS.balance, cents: totals.incomeCents - totals.expenseCents };
}
