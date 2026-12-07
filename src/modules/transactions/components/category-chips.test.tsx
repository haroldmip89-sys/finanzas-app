import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CategoryChips } from "./category-chips";

const categories = [
  { id: "c1", name: "Comida", icon: "utensils", uses: 5 },
  { id: "c2", name: "Transporte", icon: "car", uses: 3 },
  { id: "c3", name: "Ocio", icon: "gamepad", uses: 1 },
];

function renderChips(value = "c1") {
  const onChange = vi.fn();
  const onShowAll = vi.fn();
  render(<CategoryChips categories={categories} value={value} onChange={onChange} onShowAll={onShowAll} />);
  return { onChange, onShowAll };
}

describe("CategoryChips", () => {
  it("is a group of options laid out in three columns", () => {
    renderChips();

    const group = screen.getByRole("radiogroup", { name: "Categorías más usadas" });

    expect(group).toHaveClass("grid-cols-3");
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("marks only the chosen category", () => {
    renderChips("c2");

    expect(screen.getByRole("radio", { name: "Transporte" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Comida" })).toHaveAttribute("aria-checked", "false");
  });

  it("chooses a category with a click and with the keyboard", async () => {
    const user = userEvent.setup();
    const { onChange } = renderChips();

    await user.click(screen.getByRole("radio", { name: "Ocio" }));
    screen.getByRole("radio", { name: "Transporte" }).focus();
    await user.keyboard("{Enter}");

    expect(onChange).toHaveBeenNthCalledWith(1, "c3");
    expect(onChange).toHaveBeenNthCalledWith(2, "c2");
  });

  it("opens the full list with Más", async () => {
    const user = userEvent.setup();
    const { onShowAll } = renderChips();

    await user.click(screen.getByRole("button", { name: "Más…" }));

    expect(onShowAll).toHaveBeenCalledTimes(1);
  });
});
