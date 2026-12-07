import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pathname = vi.hoisted(() => ({ value: "/dashboard" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.value }));

import { HomeTabs } from "./home-tabs";

describe("HomeTabs", () => {
  beforeEach(() => {
    pathname.value = "/dashboard";
  });

  it("is a navigation named Inicio with the dashboard and the weekly summary", () => {
    render(<HomeTabs />);

    expect(screen.getByRole("navigation", { name: "Inicio" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByRole("link", { name: "Resumen semanal" })).toHaveAttribute("href", "/weekly");
  });

  it("marks the tab of the current page", () => {
    pathname.value = "/weekly";
    render(<HomeTabs />);

    expect(screen.getByRole("link", { name: "Resumen semanal" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Inicio" })).not.toHaveAttribute("aria-current");
  });
});
