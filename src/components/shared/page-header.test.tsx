import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageHeader } from "./page-header";

describe("PageHeader", () => {
  it("draws a small decorative mascot only when it has a pose, hidden on mobile and still", () => {
    const { container, rerender } = render(<PageHeader title="Metas" />);
    expect(container.querySelector("svg")).not.toBeInTheDocument();

    rerender(<PageHeader title="Metas" pose="celebrating" />);
    const mascot = container.querySelector("svg");
    expect(mascot).toHaveAttribute("data-pose", "celebrating");
    expect(mascot).toHaveAttribute("aria-hidden", "true");
    expect(mascot).toHaveClass("hidden", "sm:block");
    expect(mascot).not.toHaveClass("mascot-animated");
    expect(screen.getByRole("heading", { name: "Metas" })).toBeInTheDocument();
  });
});
