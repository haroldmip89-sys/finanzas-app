import { describe, expect, it } from "vitest";

import { orderBudgetCategories } from "./order-budget-categories";

const category = (name: string, kind: "income" | "expense" = "expense", systemKey: string | null = null) => ({
  name,
  kind,
  systemKey,
});

describe("orderBudgetCategories", () => {
  it("puts the base categories first, in the order they come with the app", () => {
    const ordered = orderBudgetCategories([
      category("Salud"),
      category("Alimentación"),
      category("Vivienda"),
      category("Transporte"),
    ]);

    expect(ordered.map((c) => c.name)).toEqual(["Alimentación", "Transporte", "Vivienda", "Salud"]);
  });

  it("puts the ones the person created after the base ones, by name", () => {
    const ordered = orderBudgetCategories([
      category("Mascotas"),
      category("Transporte"),
      category("Gimnasio"),
      category("Alimentación"),
    ]);

    expect(ordered.map((c) => c.name)).toEqual(["Alimentación", "Transporte", "Gimnasio", "Mascotas"]);
  });

  it("leaves out income categories and the system ones (balance adjustments)", () => {
    const ordered = orderBudgetCategories([
      category("Sueldo", "income"),
      category("Ajuste de saldo", "expense", "adjustment_expense"),
      category("Compras"),
    ]);

    expect(ordered.map((c) => c.name)).toEqual(["Compras"]);
  });

  it("does not need any movement history", () => {
    expect(orderBudgetCategories([])).toEqual([]);
  });
});
