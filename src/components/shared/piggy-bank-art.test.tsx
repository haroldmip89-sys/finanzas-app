import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PiggyBankArt } from "./piggy-bank-art";

describe("PiggyBankArt", () => {
  it("is decorative: hidden from screen readers, and has the coin that drops through the slot", () => {
    const { container } = render(<PiggyBankArt />);
    const svg = container.querySelector("svg")!;

    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg.querySelector('[data-part="coin"]')).toBeInTheDocument();
    expect(svg.querySelector('[data-part="body"]')).toBeInTheDocument();
  });

  it("animates from 40 px up and stays still below that", () => {
    const { container, rerender } = render(<PiggyBankArt size={96} />);
    expect(container.querySelector("svg")).toHaveClass("piggy-art");

    rerender(<PiggyBankArt size={32} />);
    expect(container.querySelector("svg")).not.toHaveClass("piggy-art");
  });

  it("keeps the proportions of the drawing", () => {
    const { container } = render(<PiggyBankArt size={200} />);

    expect(container.querySelector("svg")).toHaveAttribute("height", "150");
  });
});
