import { describe, expect, it } from "vitest";

import { summarizeClosings } from "./closings-summary";
import type { ClosingItem } from "./types/closing.types";

const item = (balanceCents: number, reservedCents: number, revertedAt: Date | null = null) =>
  ({
    balanceCents,
    reservedCents,
    unreservedCents: Math.max(balanceCents, 0) - reservedCents,
    revertedAt,
  }) as ClosingItem;

describe("summarizeClosings", () => {
  it("adds the positive balances, what was reserved and what was left, and counts the deficits", () => {
    const summary = summarizeClosings([item(60000, 40000), item(45000, 30000), item(-8000, 0)]);

    expect(summary).toEqual({ positiveCents: 105000, reservedCents: 70000, unreservedCents: 35000, deficitCount: 1 });
  });

  it("leaves out the closings that were undone", () => {
    const summary = summarizeClosings([item(60000, 40000), item(90000, 90000, new Date()), item(-1000, 0, new Date())]);

    expect(summary).toEqual({ positiveCents: 60000, reservedCents: 40000, unreservedCents: 20000, deficitCount: 0 });
  });

  it("is all zeros without closings", () => {
    expect(summarizeClosings([])).toEqual({ positiveCents: 0, reservedCents: 0, unreservedCents: 0, deficitCount: 0 });
  });
});
