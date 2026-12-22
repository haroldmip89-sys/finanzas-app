import { describe, expect, it } from "vitest";

import { isActive, isItemActive, navDirection, navItems, settingsItem } from "./nav-items";

describe("isActive", () => {
  it("matches the exact route", () => {
    expect(isActive("/dashboard", "/dashboard")).toBe(true);
  });

  it("matches nested routes", () => {
    expect(isActive("/transactions/new", "/transactions")).toBe(true);
  });

  it("does not match by partial prefix", () => {
    expect(isActive("/dashboard", "/dash")).toBe(false);
    expect(isActive("/dashboards", "/dashboard")).toBe(false);
  });

  it("matches the root only exactly", () => {
    expect(isActive("/", "/")).toBe(true);
    expect(isActive("/dashboard", "/")).toBe(false);
  });
});

describe("isItemActive", () => {
  const movements = navItems.find((i) => i.label === "Movimientos")!;

  it("is active on the item's own route", () => {
    expect(isItemActive("/transactions", movements)).toBe(true);
  });

  it("is active on its extra routes", () => {
    expect(isItemActive("/transfers", movements)).toBe(true);
    expect(isItemActive("/transfers/anything", movements)).toBe(true);
    expect(isItemActive("/closings", movements)).toBe(true);
  });

  it("keeps Ahorros active on the goals page", () => {
    const savings = navItems.find((i) => i.label === "Ahorros")!;

    expect(isItemActive("/accounts", savings)).toBe(true);
    expect(isItemActive("/goals", savings)).toBe(true);
    expect(isItemActive("/goals/anything", savings)).toBe(true);
    expect(isItemActive("/goalsx", savings)).toBe(false);
  });

  it("is not active on other routes or partial prefixes", () => {
    expect(isItemActive("/accounts", movements)).toBe(false);
    expect(isItemActive("/transferencias-x", movements)).toBe(false);
  });

  it("marks settings on /settings and /categories only", () => {
    expect(isItemActive("/settings", settingsItem)).toBe(true);
    expect(isItemActive("/categories", settingsItem)).toBe(true);
    expect(isItemActive("/accounts", settingsItem)).toBe(false);
  });
});

describe("navItems", () => {
  it("has the three main destinations", () => {
    expect(navItems.map((i) => i.label)).toEqual(["Inicio", "Movimientos", "Ahorros"]);
  });

  it("keeps transfers and categories out of the main navigation", () => {
    const hrefs = navItems.map((i) => i.href);

    expect(hrefs).not.toContain("/transfers");
    expect(hrefs).not.toContain("/categories");
  });

  it("highlights exactly one destination on every known route", () => {
    for (const route of ["/dashboard", "/weekly", "/transactions", "/transfers", "/accounts", "/budgets", "/goals"]) {
      expect(navItems.filter((i) => isItemActive(route, i))).toHaveLength(1);
    }
    // Categories belong to Ajustes, not to the main navigation.
    expect(navItems.filter((i) => isItemActive("/categories", i))).toHaveLength(0);
  });
});

describe("navDirection", () => {
  it("moves forward along the menu and back against it", () => {
    expect(navDirection("/dashboard", "/transactions")).toBe("forward");
    expect(navDirection("/transactions", "/accounts")).toBe("forward");
    expect(navDirection("/accounts", "/dashboard")).toBe("back");
    expect(navDirection("/settings", "/budgets")).toBe("back");
    expect(navDirection("/dashboard", "/settings")).toBe("forward");
  });

  it("is the same within one destination, even through its extra routes", () => {
    expect(navDirection("/transactions", "/transfers")).toBe("same");
    expect(navDirection("/accounts", "/goals")).toBe("same");
    expect(navDirection("/accounts", "/budgets")).toBe("same");
    expect(navDirection("/dashboard", "/weekly")).toBe("same");
  });

  it("is the same for a route that is not in the menu", () => {
    expect(navDirection("/dashboard", "/somewhere-else")).toBe("same");
  });
});
