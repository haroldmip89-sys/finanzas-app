import { describe, expect, it } from "vitest";

import { amountKey, buildEntries, orderCategories, parseAmount, summarizeEntries } from "./daily-summary-math";

const cat = (id: string, name: string, kind: "income" | "expense" = "expense", systemKey: string | null = null) => ({
  id,
  name,
  kind,
  icon: null,
  systemKey,
});

describe("parseAmount", () => {
  it.each([
    ["18.50", 1850],
    ["100", 10000],
    ["0.01", 1],
  ])("reads %s as %d cents", (text, cents) => {
    expect(parseAmount(text)).toBe(cents);
  });

  it.each([[undefined], [""], ["0"], ["0.00"], ["abc"], ["-5"]])("ignores %s", (text) => {
    expect(parseAmount(text as string | undefined)).toBeNull();
  });
});

describe("orderCategories", () => {
  const all = [
    cat("a", "Ropa"),
    cat("b", "Comida"),
    cat("c", "Transporte"),
    cat("d", "Ocio"),
    cat("e", "Salud"),
    cat("f", "Casa"),
    cat("g", "Sueldo", "income"),
    cat("h", "Ajuste", "expense", "adjustment_expense"),
  ];

  it("puts the most used first and the rest by name", () => {
    const { featured, rest } = orderCategories(all, "expense", ["c", "b"]);

    expect(featured.map((c) => c.name)).toEqual(["Transporte", "Comida", "Casa", "Ocio"]);
    expect(rest.map((c) => c.name)).toEqual(["Ropa", "Salud"]);
  });

  it("features four and leaves the others for 'Ver todas'", () => {
    const { featured, rest } = orderCategories(all, "expense", []);

    expect(featured).toHaveLength(4);
    expect(rest).toHaveLength(2);
  });

  it("is stable without history, by name", () => {
    const { featured } = orderCategories(all, "expense", []);

    expect(featured.map((c) => c.name)).toEqual(["Casa", "Comida", "Ocio", "Ropa"]);
  });

  it("keeps each type apart and skips system categories", () => {
    const expenses = orderCategories(all, "expense", []);
    const incomes = orderCategories(all, "income", []);

    expect([...expenses.featured, ...expenses.rest].some((c) => c.systemKey || c.kind === "income")).toBe(false);
    expect(incomes.featured.map((c) => c.name)).toEqual(["Sueldo"]);
    expect(incomes.rest).toEqual([]);
  });

  it("has nothing to show without categories", () => {
    expect(orderCategories([], "expense", [])).toEqual({ featured: [], rest: [] });
  });
});

describe("buildEntries and summarizeEntries", () => {
  const kindOf = new Map<string, "income" | "expense">([
    ["food", "expense"],
    ["salary", "income"],
  ]);

  it("turns each box with an amount into an entry of its type", () => {
    const entries = buildEntries(
      {
        [amountKey("bcp", "food")]: "18.50",
        [amountKey("bcp", "salary")]: "100",
        [amountKey("yape", "food")]: "5",
      },
      kindOf,
      ["bcp", "yape"],
    );

    expect(entries).toEqual([
      { accountId: "bcp", categoryId: "food", type: "expense", amountCents: 1850 },
      { accountId: "bcp", categoryId: "salary", type: "income", amountCents: 10000 },
      { accountId: "yape", categoryId: "food", type: "expense", amountCents: 500 },
    ]);
  });

  it("leaves out empty, zero and invalid boxes, unknown categories and unknown accounts", () => {
    const entries = buildEntries(
      {
        [amountKey("bcp", "food")]: "",
        [amountKey("bcp", "salary")]: "0",
        [amountKey("bcp", "unknown")]: "10",
        [amountKey("gone", "food")]: "10",
        [amountKey("bcp", "x")]: "abc",
      },
      kindOf,
      ["bcp"],
    );

    expect(entries).toEqual([]);
  });

  it("totals expenses, incomes and the net balance with integers", () => {
    const totals = summarizeEntries([
      { accountId: "a", categoryId: "food", type: "expense", amountCents: 1850 },
      { accountId: "a", categoryId: "food", type: "expense", amountCents: 10 },
      { accountId: "b", categoryId: "salary", type: "income", amountCents: 10000 },
    ]);

    expect(totals).toEqual({ expenseCents: 1860, incomeCents: 10000, netCents: 8140 });
  });

  it("has a negative net when there are only expenses", () => {
    const totals = summarizeEntries([{ accountId: "a", categoryId: "food", type: "expense", amountCents: 500 }]);

    expect(totals).toEqual({ expenseCents: 500, incomeCents: 0, netCents: -500 });
  });

  it("is all zero without entries", () => {
    expect(summarizeEntries([])).toEqual({ expenseCents: 0, incomeCents: 0, netCents: 0 });
  });
});
