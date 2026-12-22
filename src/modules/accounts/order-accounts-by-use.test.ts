import { describe, expect, it } from "vitest";

import { orderAccountsByUse } from "./order-accounts-by-use";

const account = (id: string, name: string) => ({ id, name });

describe("orderAccountsByUse", () => {
  it("puts the most used first and the rest by name", () => {
    const accounts = [account("1", "Yape"), account("2", "BCP"), account("3", "Efectivo"), account("4", "Ahorros")];

    const ordered = orderAccountsByUse(accounts, [
      { accountId: "3", uses: 9 },
      { accountId: "1", uses: 2 },
    ]);

    expect(ordered.map((a) => a.name)).toEqual(["Efectivo", "Yape", "Ahorros", "BCP"]);
  });

  it("treats an account without usage data as unused, and does not change the original list", () => {
    const accounts = [account("1", "Zeta"), account("2", "Alfa")];

    expect(orderAccountsByUse(accounts, []).map((a) => a.name)).toEqual(["Alfa", "Zeta"]);
    expect(accounts.map((a) => a.name)).toEqual(["Zeta", "Alfa"]);
  });
});
