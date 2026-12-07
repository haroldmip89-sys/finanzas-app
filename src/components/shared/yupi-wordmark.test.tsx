import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { YupiWordmark } from "./yupi-wordmark";

describe("YupiWordmark", () => {
  it("draws the lettering as a decoration, from the vector file", () => {
    const { container } = render(<YupiWordmark />);
    const image = container.querySelector("img")!;

    expect(image).toHaveAttribute("src", "/brand/yupi-letras.svg");
    expect(image).toHaveAttribute("alt", "");
  });

  it("keeps the proportions of the lettering for any height", () => {
    const { container } = render(<YupiWordmark height={40} />);
    const image = container.querySelector("img")!;

    expect(image).toHaveAttribute("height", "40");
    expect(image).toHaveAttribute("width", String(Math.round((40 * 850) / 380)));
  });
});
