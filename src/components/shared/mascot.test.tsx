import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MASCOT_ANIMATION_MIN_SIZE, MASCOT_POSES, Mascot } from "./mascot";

describe("Mascot", () => {
  it("has seven poses", () => {
    expect(MASCOT_POSES).toEqual(["happy", "celebrating", "thinking", "worried", "sleeping", "rich", "cool"]);
  });

  it.each(MASCOT_POSES)("draws the %s pose with its parts", (pose) => {
    const { container } = render(<Mascot pose={pose} />);
    const svg = container.querySelector("svg")!;

    expect(svg).toHaveAttribute("data-pose", pose);
    for (const part of ["head", "ears", "snout", "mouth", "eyes", "arms", "feet", "body"]) {
      expect(svg.querySelector(`[data-part="${part}"]`), part).not.toBeNull();
    }
  });

  it("is decorative by default: hidden from screen readers", () => {
    const { container } = render(<Mascot />);

    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("is an image with a name when it has a label", () => {
    render(<Mascot pose="worried" label="Yupi preocupado" />);

    expect(screen.getByRole("img", { name: "Yupi preocupado" })).toBeInTheDocument();
  });

  it("uses its size and gives each drawing its own gradient ids", () => {
    const { container } = render(
      <>
        <Mascot size={64} />
        <Mascot size={64} />
      </>,
    );
    const svgs = container.querySelectorAll("svg");
    const ids = [...container.querySelectorAll("linearGradient")].map((g) => g.id);

    expect(svgs[0]).toHaveAttribute("width", "64");
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("only the happy pose has no extras", () => {
    const extras = (pose: Parameters<typeof Mascot>[0]["pose"]) =>
      render(<Mascot pose={pose} />).container.querySelector('[data-part="extras"]') !== null;

    expect(extras("happy")).toBe(false);
    expect(extras("thinking")).toBe(true);
    expect(extras("worried")).toBe(true);
    expect(extras("celebrating")).toBe(true);
    expect(extras("sleeping")).toBe(true);
    expect(extras("rich")).toBe(true);
    expect(extras("cool")).toBe(true);
  });
});

describe("Mascot open mouth", () => {
  it.each(["happy", "celebrating"] as const)("keeps the tongue of the %s pose inside the mouth", (pose) => {
    const { container } = render(<Mascot pose={pose} />);
    const mouth = container.querySelector('[data-part="mouth"]')!;
    const clip = mouth.querySelector("clipPath")!;
    const tongue = mouth.querySelector("ellipse")!;

    expect(clip.id).not.toBe("");
    expect(tongue).toHaveAttribute("clip-path", `url(#${clip.id})`);
  });
});

describe("Mascot animation", () => {
  it("animates from the minimum size up and stays still below it", () => {
    const { container, rerender } = render(<Mascot pose="happy" size={MASCOT_ANIMATION_MIN_SIZE} />);
    expect(container.querySelector("svg")).toHaveClass("mascot-animated");

    rerender(<Mascot pose="happy" size={MASCOT_ANIMATION_MIN_SIZE - 1} />);
    expect(container.querySelector("svg")).not.toHaveClass("mascot-animated");
  });

  it.each(["sleeping", "celebrating", "worried", "thinking", "rich", "cool"] as const)("has the parts the %s animation moves", (pose) => {
    const { container } = render(<Mascot pose={pose} />);

    for (const part of ["body", "shadow", "extras"]) {
      expect(container.querySelector(`[data-part="${part}"]`), part).not.toBeNull();
    }
  });
});
