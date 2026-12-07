import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const tx = vi.hoisted(() => ({ listTransactionsAction: vi.fn() }));
const per = vi.hoisted(() => ({ getPeriodSettingsAction: vi.fn(), savePeriodSettingsAction: vi.fn() }));
vi.mock("../actions/transactions.actions", () => tx);
vi.mock("@/modules/period/actions/period.actions", () => per);

import { PeriodBalanceCard } from "./period-balance-card";

function renderCard() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PeriodBalanceCard />
    </QueryClientProvider>,
  );
}

const page = (incomeCents: number, expenseCents: number) => ({
  ok: true,
  data: { items: [], total: 0, page: 1, pageSize: 1, totals: { incomeCents, expenseCents } },
});

describe("PeriodBalanceCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-01-05T15:00:00Z"));
    per.getPeriodSettingsAction.mockResolvedValue({ ok: true, data: { startDay: 28 } });
    tx.listTransactionsAction.mockResolvedValue(page(320000, 123640));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("asks for the totals of the person's own period, not of any list filter", async () => {
    renderCard();

    expect(await screen.findByText("28 dic a 27 ene")).toBeInTheDocument();
    expect(tx.listTransactionsAction).toHaveBeenCalledWith({
      from: "2026-12-28",
      to: "2027-01-27",
      page: 1,
      pageSize: 1,
    });
    expect(screen.getByText("S/ 1,963.60")).toBeInTheDocument();
  });

  it("does not ask for any movement before the period is known", async () => {
    let resolve: (value: unknown) => void = () => {};
    per.getPeriodSettingsAction.mockReturnValue(new Promise((r) => (resolve = r)));
    renderCard();

    expect(tx.listTransactionsAction).not.toHaveBeenCalled();
    resolve({ ok: true, data: { startDay: 28 } });
    expect(await screen.findByText("28 dic a 27 ene")).toBeInTheDocument();
  });

  it("shows a retryable error when the totals do not load", async () => {
    tx.listTransactionsAction.mockResolvedValue({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    renderCard();

    expect(await screen.findByRole("button", { name: "Reintentar" })).toBeInTheDocument();
  });
});
