import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const vis = vi.hoisted(() => ({ hidden: false }));
vi.mock("@/hooks/use-balance-visibility", () => ({ useBalanceVisibility: () => ({ hidden: vis.hidden }) }));

import type { FilterState } from "../hooks/use-transaction-filters";
import { TransactionFilters } from "./transaction-filters";

const filters: FilterState = { from: "2026-12-01", to: "2026-12-31", type: "", accountId: "", categoryId: "" };

function renderFilters(props: Partial<React.ComponentProps<typeof TransactionFilters>> = {}) {
  return render(
    <TransactionFilters
      filters={filters}
      onChange={vi.fn()}
      onReset={vi.fn()}
      isFiltered={false}
      accountOptions={[]}
      categoryOptions={[]}
      {...props}
    />,
  );
}

describe("TransactionFilters total", () => {
  beforeEach(() => {
    vis.hidden = false;
  });

  it("shows no total while nothing is filtered", () => {
    renderFilters({ total: null });

    expect(screen.queryByText(/Gastos|Ingresos|Balance/)).not.toBeInTheDocument();
  });

  it("writes the total next to the title, in the same line of the summary", () => {
    const { container } = renderFilters({ isFiltered: true, total: { label: "Gastos", cents: 120_050 } });

    const summary = container.querySelector("summary")!;
    expect(summary).toHaveTextContent("Filtros");
    expect(summary).toHaveTextContent("Activos");
    expect(summary).toHaveTextContent(/Gastos S\/\s1,?200\.50/);
  });

  it("writes a negative balance with its minus sign", () => {
    const { container } = renderFilters({ isFiltered: true, total: { label: "Balance", cents: -5_000 } });

    expect(container.querySelector("summary")).toHaveTextContent(/Balance −S\/\s50\.00/);
  });

  it("hides the amount when the balance is hidden, but keeps its label", () => {
    vis.hidden = true;
    renderFilters({ isFiltered: true, total: { label: "Ingresos", cents: 300_000 } });

    expect(screen.getByText(/Ingresos/)).toHaveTextContent("S/ ****.**");
    expect(screen.queryByText(/3,?000\.00/)).not.toBeInTheDocument();
  });
});
