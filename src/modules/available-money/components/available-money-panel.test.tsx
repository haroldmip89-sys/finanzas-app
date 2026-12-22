import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { computeAvailableMoney } from "../available-money";
import { AvailableMoneyPanel } from "./available-money-panel";

const NOW = new Date("2026-11-15T15:00:00Z");
const accounts = [{ type: "bank", balanceCents: 100000, archivedAt: null, includeInAvailable: true }] as const;

function renderPanel(virtualCents: number) {
  return render(
    <AvailableMoneyPanel
      money={computeAvailableMoney([...accounts], NOW, virtualCents)}
      allocation={null}
      hidden={false}
      onToggleHidden={vi.fn()}
    />,
  );
}

describe("AvailableMoneyPanel: the virtual piggy bank line", () => {
  it("shows what is set apart in the Alcancía as a line of the detail, and the figure already without it", async () => {
    const user = userEvent.setup();
    renderPanel(30000);

    expect(screen.getAllByText(/S\/\s700\.00/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "¿Cómo se calculó?" }));

    expect(screen.getByText("Apartado en la Alcancía")).toBeInTheDocument();
    expect(screen.getByText(/−S\/\s300\.00/)).toBeInTheDocument();
  });

  it("does not show the line when nothing is set apart", async () => {
    const user = userEvent.setup();
    renderPanel(0);

    await user.click(screen.getByRole("button", { name: "¿Cómo se calculó?" }));

    expect(screen.queryByText("Apartado en la Alcancía")).not.toBeInTheDocument();
  });
});
