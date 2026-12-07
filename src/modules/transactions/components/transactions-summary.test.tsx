import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { TransactionsSummary } from "./transactions-summary";

function renderSummary(
  incomeCents: number,
  expenseCents: number,
  startDay = 1,
  range = { from: "2026-12-01", to: "2026-12-31" },
) {
  render(<TransactionsSummary totals={{ incomeCents, expenseCents }} startDay={startDay} range={range} />);
  return screen.getByRole("region", { name: "Resumen del período" });
}

describe("TransactionsSummary", () => {
  it("is a single card with the balance, the incomes and the expenses", () => {
    const card = renderSummary(320000, 123640);

    expect(within(card).getByText("Balance del período").parentElement?.nextElementSibling).toHaveTextContent("S/ 1,963.60");
    // Each flow is "icon + label" followed by its amount.
    expect(within(card).getByText("Ingresos").parentElement?.nextElementSibling).toHaveTextContent("S/ 3,200.00");
    expect(within(card).getByText("Gastos").parentElement?.nextElementSibling).toHaveTextContent("S/ 1,236.40");
    expect(screen.getAllByRole("region")).toHaveLength(1);
  });

  it("states a negative balance with a minus sign", () => {
    const card = renderSummary(10000, 25000);

    expect(within(card).getByText("Balance del período").parentElement?.nextElementSibling).toHaveTextContent("−S/ 150.00");
  });

  it("is zero without movements", () => {
    const card = renderSummary(0, 0);

    expect(within(card).getByText("Balance del período").parentElement?.nextElementSibling).toHaveTextContent("S/ 0.00");
  });

  it("says the balance adjustments are not counted in a bubble opened from the info icon", async () => {
    const user = userEvent.setup();
    renderSummary(100, 50);
    const note = /Los ajustes de saldo no se cuentan en estos totales/;

    expect(screen.queryByText(note)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Más información sobre el balance del período" }));

    expect(await screen.findByText(note)).toBeInTheDocument();
  });

  it("shows the period at the bottom of the card, inside it", () => {
    const card = renderSummary(100, 50, 28, { from: "2026-12-28", to: "2027-01-27" });

    expect(within(card).getByText("28 dic a 27 ene")).toBeInTheDocument();
  });

  it("tells which day the period starts on in the info bubble", async () => {
    const user = userEvent.setup();
    renderSummary(100, 50, 28, { from: "2026-12-28", to: "2027-01-27" });

    await user.click(screen.getByRole("button", { name: "Más información sobre el balance del período" }));

    expect(await screen.findByText(/Tu período empieza el día 28 de cada mes/)).toBeInTheDocument();
  });

  it("says the period is the calendar month when it starts on day 1", async () => {
    const user = userEvent.setup();
    renderSummary(100, 50);

    await user.click(screen.getByRole("button", { name: "Más información sobre el balance del período" }));

    expect(await screen.findByText(/Tu período es el mes calendario/)).toBeInTheDocument();
  });

  it("names each flow in text, not only with color or icon", () => {
    const card = renderSummary(100, 50);

    expect(within(card).getByText("Ingresos")).toBeInTheDocument();
    expect(within(card).getByText("Gastos")).toBeInTheDocument();
    expect(card.querySelectorAll("svg[aria-hidden='true']").length).toBeGreaterThanOrEqual(2);
  });

  it("shows the pig with money, the incomes in green and the expenses in red, on a pink gradient", () => {
    const card = renderSummary(320000, 123640);

    expect(card.querySelector('svg[data-pose="rich"]')).toBeInTheDocument();
    expect(within(card).getByText("S/ 3,200.00")).toHaveClass("text-income");
    expect(within(card).getByText("S/ 1,236.40")).toHaveClass("text-destructive");
    expect(card).toHaveClass("from-surface-pink-from", "to-surface-pink-to");
  });
});
