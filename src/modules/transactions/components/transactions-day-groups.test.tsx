import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const tx = vi.hoisted(() => ({
  listTransactionsAction: vi.fn(),
  createTransactionAction: vi.fn(),
  updateTransactionAction: vi.fn(),
  deleteTransactionAction: vi.fn(),
  listFrequentCategoriesAction: vi.fn(),
}));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn() }));
const cat = vi.hoisted(() => ({ listCategoriesAction: vi.fn() }));
const mind = vi.hoisted(() => ({ getMindfulSettingsAction: vi.fn(), saveMindfulSettingsAction: vi.fn() }));
vi.mock("../actions/transactions.actions", () => tx);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("@/modules/categories/actions/categories.actions", () => cat);
vi.mock("@/modules/mindful-purchase/actions/settings.actions", () => mind);
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { TransactionsPage } from "./transactions-page";

const FOOD = "11111111-1111-4111-8111-111111111111";

const item = (overrides: Record<string, unknown> = {}) => ({
  id: crypto.randomUUID(),
  type: "expense",
  amountCents: 12000,
  date: "2026-12-06",
  note: null,
  accountId: "3f1c2b4a-1b2c-4d5e-8f90-1234567890ab",
  accountName: "BCP Ahorros",
  categoryId: FOOD,
  categoryName: "Comida",
  categoryIcon: "utensils",
  isAdjustment: false,
  ...overrides,
});

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TransactionsPage />
    </QueryClientProvider>,
  );
}

/** The line with the day and its net total, above the list of the day. */
function headerOf(group: HTMLElement): HTMLElement {
  return within(group).getByRole("heading").parentElement as HTMLElement;
}

describe("TransactionsPage: grouped by day", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Sunday 6 Dec 2026 in Lima.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-06T15:00:00Z"));
    acc.listAccountsAction.mockResolvedValue({ ok: true, data: [] });
    cat.listCategoriesAction.mockResolvedValue({ ok: true, data: [] });
    tx.listFrequentCategoriesAction.mockResolvedValue({ ok: true, data: [] });
    mind.getMindfulSettingsAction.mockResolvedValue({
      ok: true,
      data: { enabled: true, thresholdCents: 10000, pauseMinutes: 1440 },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function listOf(items: ReturnType<typeof item>[]) {
    tx.listTransactionsAction.mockResolvedValue({
      ok: true,
      data: { items, total: items.length, page: 1, pageSize: 20, totals: { incomeCents: 0, expenseCents: 0 } },
    });
  }

  it("shows a header per day with Hoy and Ayer in words and the net of the day", async () => {
    listOf([
      item({ amountCents: 12000 }),
      item({ type: "income", amountCents: 50000, categoryName: "Sueldo" }),
      item({ date: "2026-12-05", amountCents: 3000, categoryName: "Transporte" }),
    ]);
    renderPage();

    const today = await screen.findByRole("region", { name: "Hoy" });
    const yesterday = screen.getByRole("region", { name: "Ayer" });

    expect(within(today).getAllByRole("listitem")).toHaveLength(2);
    expect(headerOf(today)).toHaveTextContent(/S\/\s380\.00/);
    expect(within(yesterday).getAllByRole("listitem")).toHaveLength(1);
    expect(headerOf(yesterday)).toHaveTextContent(/−S\/\s30\.00/);
  });

  it("does not repeat the date in each row, because the header gives it", async () => {
    listOf([item({ date: "2026-12-06" })]);
    renderPage();

    const group = await screen.findByRole("region", { name: "Hoy" });

    expect(within(group).getByText("BCP Ahorros")).toBeInTheDocument();
    expect(within(group).queryByText(/6 dic 2026/)).not.toBeInTheDocument();
  });

  it("keeps the amount with its sign and tints the icon tile of an income", async () => {
    listOf([item({ type: "income", amountCents: 50000, categoryName: "Sueldo" })]);
    const { container } = renderPage();

    expect(await screen.findByText(/\+S\/\s500\.00/)).toBeInTheDocument();
    expect(container.querySelector(".bg-income\\/12")).not.toBeNull();
  });

  it("keeps a balance adjustment in its day but out of the total, with a neutral tile", async () => {
    listOf([
      item({ amountCents: 1000 }),
      item({ type: "income", amountCents: 99900, isAdjustment: true, categoryName: "Ajuste de saldo" }),
    ]);
    const { container } = renderPage();

    const group = await screen.findByRole("region", { name: "Hoy" });

    expect(within(group).getAllByRole("listitem")).toHaveLength(2);
    expect(headerOf(group)).toHaveTextContent(/−S\/\s10\.00/);
    expect(container.querySelector(".bg-muted.text-muted-foreground")).not.toBeNull();
  });
});
