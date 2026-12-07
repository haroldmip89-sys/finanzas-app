import { describe, expect, it } from "vitest";

import { groupByDay } from "@/modules/transactions/transactions-grouping";

import { exampleAvailableMoney, exampleBudgetAllocation, exampleMovements, exampleTotals } from "./landing-example";

// Thursday 3 Dec 2026 in Lima.
const NOW = new Date("2026-12-03T15:00:00Z");

describe("example data of the welcome page", () => {
  it("has available money worked out by the real function: balance minus card debt", () => {
    const money = exampleAvailableMoney(NOW);

    expect(money.liquidCents).toBe(150000);
    expect(money.cardDebtCents).toBe(25000);
    expect(money.availableCents).toBe(125000);
  });

  it("has a budget, so the card shows what is pending in it", () => {
    const allocation = exampleBudgetAllocation(exampleAvailableMoney(NOW));

    expect(allocation.hasBudgets).toBe(true);
    expect(allocation.pendingCents).toBe(72000);
    expect(allocation.unassignedCents).toBe(53000);
  });

  it("has movements of today and yesterday, so the list is grouped like the app", () => {
    const groups = groupByDay(exampleMovements(NOW), NOW);

    expect(groups.map((g) => [g.label, g.items.length])).toEqual([
      ["Hoy", 3],
      ["Ayer", 2],
    ]);
  });

  it("has unique ids and totals that match the movements", () => {
    const items = exampleMovements(NOW);

    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    expect(exampleTotals(items)).toEqual({ incomeCents: 320000, expenseCents: 12680 + 3500 + 8900 + 4500 });
  });
});
