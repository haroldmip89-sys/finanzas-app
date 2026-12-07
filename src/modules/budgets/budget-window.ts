import { addMonths, currentMonthKey, formatMonth } from "@/lib/dates";

import { BUDGET_MAX_MONTHS_AHEAD, BUDGET_MIN_MONTH } from "./constants/budget-window";

/** The first and the last month ("YYYY-MM") budgets can be made for, today. */
export function budgetMonthBounds(now: Date = new Date()): { min: string; max: string } {
  return { min: BUDGET_MIN_MONTH, max: addMonths(currentMonthKey(now), BUDGET_MAX_MONTHS_AHEAD) };
}

export function isBudgetMonthAllowed(month: string, now: Date = new Date()): boolean {
  const { min, max } = budgetMonthBounds(now);
  // "YYYY-MM" keys compare correctly as text.
  return month >= min && month <= max;
}

/** "Solo puedes presupuestar desde enero 2026 hasta mayo 2027." */
export function budgetWindowMessage(now: Date = new Date()): string {
  const { min, max } = budgetMonthBounds(now);
  return `Solo puedes presupuestar desde ${formatMonth(min)} hasta ${formatMonth(max)}.`;
}
