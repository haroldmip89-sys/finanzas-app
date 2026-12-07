import { describe, expect, it } from "vitest";

import { groupByDay, signedPen } from "./transactions-grouping";
import type { TransactionListItem } from "./types/transaction.types";

// Sunday 6 Dec 2026 in Lima.
const NOW = new Date("2026-12-06T15:00:00Z");

function item(overrides: Partial<TransactionListItem>): TransactionListItem {
  return {
    id: crypto.randomUUID(),
    type: "expense",
    amountCents: 1000,
    date: "2026-12-06",
    note: null,
    accountId: "a1",
    accountName: "BCP",
    categoryId: "c1",
    categoryName: "Comida",
    categoryIcon: null,
    isAdjustment: false,
    ...overrides,
  };
}

describe("groupByDay", () => {
  it("is empty without movements", () => {
    expect(groupByDay([], NOW)).toEqual([]);
  });

  it("groups by day keeping the order, with Hoy and Ayer in words and older days as dates", () => {
    const groups = groupByDay(
      [
        item({ date: "2026-12-06" }),
        item({ date: "2026-12-06" }),
        item({ date: "2026-12-05" }),
        item({ date: "2026-11-30" }),
      ],
      NOW,
    );

    expect(groups.map((g) => [g.label, g.items.length])).toEqual([
      ["Hoy", 2],
      ["Ayer", 1],
      ["30 nov 2026", 1],
    ]);
  });

  it("totals the day as income minus expenses", () => {
    const [group] = groupByDay(
      [
        item({ type: "income", amountCents: 300000 }),
        item({ type: "expense", amountCents: 12000 }),
        item({ type: "expense", amountCents: 3000 }),
      ],
      NOW,
    );

    expect(group.netCents).toBe(285000);
  });

  it("is negative when the day spends more than it earns", () => {
    const [group] = groupByDay([item({ amountCents: 2500 })], NOW);

    expect(group.netCents).toBe(-2500);
  });

  it("does not count balance adjustments in the total, but keeps them in the list", () => {
    const [group] = groupByDay(
      [item({ amountCents: 1000 }), item({ amountCents: 50000, isAdjustment: true, type: "income" })],
      NOW,
    );

    expect(group.netCents).toBe(-1000);
    expect(group.items).toHaveLength(2);
  });

  it("uses the Lima day to decide what is today", () => {
    // 03:00 UTC on 7 Dec is still 6 Dec at night in Lima.
    const [group] = groupByDay([item({ date: "2026-12-06" })], new Date("2026-12-07T03:00:00Z"));

    expect(group.label).toBe("Hoy");
  });
});

describe("signedPen", () => {
  it("writes a minus sign for negative amounts", () => {
    expect(signedPen(-2500).replace(/ /g, " ")).toBe("−S/ 25.00");
    expect(signedPen(2500).replace(/ /g, " ")).toBe("S/ 25.00");
  });
});
