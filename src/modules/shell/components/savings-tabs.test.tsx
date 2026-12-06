import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pathname = vi.hoisted(() => ({ value: "/accounts" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.value }));

import { SavingsTabs } from "./savings-tabs";

describe("SavingsTabs", () => {
  beforeEach(() => {
    pathname.value = "/accounts";
  });

  it("links to accounts and goals", () => {
    render(<SavingsTabs />);

    expect(screen.getByRole("link", { name: "Cuentas" })).toHaveAttribute("href", "/accounts");
    expect(screen.getByRole("link", { name: "Metas" })).toHaveAttribute("href", "/goals");
  });

  it("marks the accounts tab on /accounts and the goals tab on /goals", () => {
    const { unmount } = render(<SavingsTabs />);
    expect(screen.getByRole("link", { name: "Cuentas" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Metas" })).not.toHaveAttribute("aria-current");
    unmount();

    pathname.value = "/goals";
    render(<SavingsTabs />);
    expect(screen.getByRole("link", { name: "Metas" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Cuentas" })).not.toHaveAttribute("aria-current");
  });

  it("is a navigation named Ahorros", () => {
    render(<SavingsTabs />);

    expect(screen.getByRole("navigation", { name: "Ahorros" })).toBeInTheDocument();
  });
});
