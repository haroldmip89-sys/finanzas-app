import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const pathname = vi.hoisted(() => ({ value: "/dashboard" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.value }));

import { PageTransition } from "./page-transition";

function wrapper() {
  // The text sits directly in the element that carries the animation class.
  return screen.getByText("Contenido");
}

describe("PageTransition", () => {
  it("does not animate the first load", () => {
    pathname.value = "/dashboard";
    render(<PageTransition>Contenido</PageTransition>);

    expect(wrapper().className).toBe("");
  });

  it("slides in from the right when moving forward in the menu and from the left when going back", () => {
    pathname.value = "/dashboard";
    const { rerender } = render(<PageTransition>Contenido</PageTransition>);

    pathname.value = "/accounts";
    rerender(<PageTransition>Contenido</PageTransition>);
    expect(wrapper()).toHaveClass("fx-page-right");

    pathname.value = "/transactions";
    rerender(<PageTransition>Contenido</PageTransition>);
    expect(wrapper()).toHaveClass("fx-page-left");
  });

  it("only fades between the tabs of one destination", () => {
    pathname.value = "/transactions";
    const { rerender } = render(<PageTransition>Contenido</PageTransition>);

    pathname.value = "/transfers";
    rerender(<PageTransition>Contenido</PageTransition>);

    expect(wrapper()).toHaveClass("fx-page-fade");
    expect(wrapper()).not.toHaveClass("fx-page-right");
  });
});
