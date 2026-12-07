import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StickyTotalsBar } from "./sticky-totals-bar";

describe("StickyTotalsBar", () => {
  it("shows its content", () => {
    render(
      <StickyTotalsBar>
        <button type="button">Guardar</button>
      </StickyTotalsBar>,
    );

    expect(screen.getByRole("button", { name: "Guardar" })).toBeInTheDocument();
  });

  it("reaches the bottom edge of the sheet: it cancels the padding of the sheet below it, with the phone inset", () => {
    const { container } = render(<StickyTotalsBar>x</StickyTotalsBar>);
    const bar = container.firstElementChild as HTMLElement;

    expect(bar).toHaveClass("sticky");
    expect(bar.className).toContain("-bottom-[calc(1rem+env(safe-area-inset-bottom))]");
    expect(bar.className).toContain("-mb-[calc(1rem+env(safe-area-inset-bottom))]");
    expect(bar).toHaveClass("sm:-bottom-6", "sm:-mb-6");
  });

  it("hides what scrolls behind it: solid background, above the content", () => {
    const { container } = render(<StickyTotalsBar>x</StickyTotalsBar>);
    const bar = container.firstElementChild as HTMLElement;

    expect(bar).toHaveClass("bg-popover", "z-10");
  });

  it("has a violet border and a small shadow on top that changes colour", () => {
    const { container } = render(<StickyTotalsBar>x</StickyTotalsBar>);
    const bar = container.firstElementChild as HTMLElement;

    expect(bar).toHaveClass("border-t", "border-primary/40", "fx-bar-glow");
    // The old big shadow is gone.
    expect(bar.className).not.toContain("shadow-[");
  });
});
