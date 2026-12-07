import { describe, expect, it } from "vitest";

import { budgetMonthBounds, budgetWindowMessage, isBudgetMonthAllowed } from "./budget-window";

const NOW = new Date("2026-12-10T15:00:00Z");

describe("budget window", () => {
  it("goes from January 2026 to five months after the current month", () => {
    expect(budgetMonthBounds(NOW)).toEqual({ min: "2026-01", max: "2027-05" });
    expect(budgetMonthBounds(new Date("2026-08-01T15:00:00Z"))).toEqual({ min: "2026-01", max: "2027-01" });
  });

  it("tells which months are allowed, ends included", () => {
    expect(isBudgetMonthAllowed("2026-01", NOW)).toBe(true);
    expect(isBudgetMonthAllowed("2025-12", NOW)).toBe(false);
    expect(isBudgetMonthAllowed("2027-05", NOW)).toBe(true);
    expect(isBudgetMonthAllowed("2027-06", NOW)).toBe(false);
  });

  it("explains the window with the names of the months", () => {
    expect(budgetWindowMessage(NOW)).toBe("Solo puedes presupuestar desde enero 2026 hasta mayo 2027.");
  });
});
