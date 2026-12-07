import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EmptyState } from "./empty-state";

describe("EmptyState", () => {
  it("shows Yupi sleeping, as decoration, over the message and the action", () => {
    const { container } = render(
      <EmptyState title="Aún no tienes cuentas" description="Crea la primera." action={<button type="button">Crear</button>} />,
    );

    const mascot = container.querySelector("svg");
    expect(mascot).toHaveAttribute("data-pose", "sleeping");
    expect(mascot).toHaveAttribute("aria-hidden", "true");
    expect(mascot).toHaveClass("mascot-animated");
    expect(screen.getByText("Aún no tienes cuentas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Crear" })).toBeInTheDocument();
  });
});
