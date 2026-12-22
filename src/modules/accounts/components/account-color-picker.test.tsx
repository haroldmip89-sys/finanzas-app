import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AccountColorPicker } from "./account-color-picker";

describe("AccountColorPicker", () => {
  it("offers the eight colours with their names, violet first", () => {
    render(<AccountColorPicker value="violet" onChange={vi.fn()} />);

    expect(screen.getAllByRole("radio").map((r) => r.getAttribute("aria-label"))).toEqual([
      "Violeta",
      "Azul",
      "Turquesa",
      "Verde",
      "Ámbar",
      "Naranja",
      "Rojo",
      "Rosa",
    ]);
    expect(screen.getByRole("radiogroup", { name: "Color de la cuenta" })).toBeInTheDocument();
  });

  it("marks only the chosen colour, with a check, and tells the choice in text", () => {
    render(<AccountColorPicker value="green" onChange={vi.fn()} />);

    expect(screen.getByRole("radio", { name: "Verde" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Violeta" })).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("radio", { name: "Verde" }).querySelector("svg")).toBeInTheDocument();
  });

  it("calls onChange with the key of the colour that is tapped", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<AccountColorPicker value="violet" onChange={onChange} />);

    await user.click(screen.getByRole("radio", { name: "Rojo" }));

    expect(onChange).toHaveBeenCalledWith("red");
  });

  it("gives each swatch 44 px to tap", () => {
    render(<AccountColorPicker value="violet" onChange={vi.fn()} />);

    for (const radio of screen.getAllByRole("radio")) expect(radio).toHaveClass("size-11");
  });
});
