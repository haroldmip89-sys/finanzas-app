import { addDays, todayInLima } from "@/lib/dates";
import { computeAvailableMoney, type AvailableMoney } from "@/modules/available-money/available-money";
import { computeBudgetAllocation, type BudgetAllocation } from "@/modules/available-money/budget-allocation";
import type { TransactionListItem, TransactionTotals } from "@/modules/transactions/types/transaction.types";

/**
 * Example data of the welcome page. It goes through the same functions as the
 * real app (available money, budget allocation, grouping by day), so the
 * example cards are the real ones, with figures that are nobody's.
 */
const EXAMPLE_ACCOUNTS = [
  { type: "bank", balanceCents: 150000, archivedAt: null, includeInAvailable: true },
  { type: "card", balanceCents: -25000, archivedAt: null, includeInAvailable: true },
] as const;

const EXAMPLE_BUDGETS = [
  { amountCents: 50000, spentCents: 12000 },
  { amountCents: 40000, spentCents: 6000 },
];

export function exampleAvailableMoney(now: Date = new Date()): AvailableMoney {
  return computeAvailableMoney([...EXAMPLE_ACCOUNTS], now);
}

export function exampleBudgetAllocation(money: AvailableMoney): BudgetAllocation {
  return computeBudgetAllocation(money.availableCents, EXAMPLE_BUDGETS);
}

type ExampleMovement = Pick<
  TransactionListItem,
  "type" | "amountCents" | "categoryName" | "categoryIcon" | "accountName"
> & { daysAgo: number };

const EXAMPLE_MOVEMENTS: ExampleMovement[] = [
  { daysAgo: 0, type: "income", amountCents: 320000, categoryName: "Sueldo", categoryIcon: "wallet", accountName: "Cuenta principal" },
  { daysAgo: 0, type: "expense", amountCents: 12680, categoryName: "Comida", categoryIcon: "utensils", accountName: "Cuenta principal" },
  { daysAgo: 0, type: "expense", amountCents: 3500, categoryName: "Transporte", categoryIcon: "car", accountName: "Efectivo" },
  { daysAgo: 1, type: "expense", amountCents: 8900, categoryName: "Servicios", categoryIcon: "zap", accountName: "Cuenta principal" },
  { daysAgo: 1, type: "expense", amountCents: 4500, categoryName: "Ocio", categoryIcon: "gamepad", accountName: "Tarjeta" },
];

/** Movements of today and yesterday, so the list shows "Hoy" and "Ayer" like the app does. */
export function exampleMovements(now: Date = new Date()): TransactionListItem[] {
  const today = todayInLima(now);
  return EXAMPLE_MOVEMENTS.map(({ daysAgo, ...movement }, index) => ({
    id: `example-${index}`,
    date: addDays(today, -daysAgo),
    note: null,
    accountId: `example-account-${movement.accountName}`,
    categoryId: `example-category-${movement.categoryName}`,
    isAdjustment: false,
    ...movement,
  }));
}

export function exampleTotals(items: TransactionListItem[]): TransactionTotals {
  const sum = (type: TransactionListItem["type"]) =>
    items.filter((i) => i.type === type).reduce((total, i) => total + i.amountCents, 0);
  return { incomeCents: sum("income"), expenseCents: sum("expense") };
}
