import { describe, expect, it } from "vitest";

import { describeFilterTotal } from "./filter-total";

const totals = { incomeCents: 300_000, expenseCents: 120_050 } as const;

describe("describeFilterTotal", () => {
  it("shows the expenses when only expenses are filtered", () => {
    expect(describeFilterTotal("expense", totals)).toEqual({ label: "Gastos", cents: 120_050 });
  });

  it("shows the income when only income is filtered", () => {
    expect(describeFilterTotal("income", totals)).toEqual({ label: "Ingresos", cents: 300_000 });
  });

  it("shows the balance (income minus expense) when there is no type", () => {
    expect(describeFilterTotal("", totals)).toEqual({ label: "Balance", cents: 179_950 });
  });

  it("keeps the balance negative when the expenses are higher", () => {
    expect(describeFilterTotal("", { incomeCents: 1_000, expenseCents: 6_000 })).toEqual({ label: "Balance", cents: -5_000 });
  });
});
