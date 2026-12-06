import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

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
  amountCents: 12680,
  date: "2026-11-12",
  note: "Compras de la semana",
  accountId: "3f1c2b4a-1b2c-4d5e-8f90-1234567890ab",
  accountName: "BCP Ahorros",
  categoryId: FOOD,
  categoryName: "Comida",
  categoryIcon: "utensils",
  isAdjustment: false,
  ...overrides,
});

function page(items: ReturnType<typeof item>[]) {
  return {
    ok: true as const,
    data: { items, total: items.length, page: 1, pageSize: 20, totals: { incomeCents: 0, expenseCents: 0 } },
  };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TransactionsPage />
    </QueryClientProvider>,
  );
}

describe("TransactionsPage: detail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    acc.listAccountsAction.mockResolvedValue({
      ok: true,
      data: [{ id: "3f1c2b4a-1b2c-4d5e-8f90-1234567890ab", name: "BCP Ahorros", type: "bank", archivedAt: null, balanceCents: 0 }],
    });
    cat.listCategoriesAction.mockResolvedValue({
      ok: true,
      data: [{ id: FOOD, name: "Comida", kind: "expense", icon: "utensils", archivedAt: null, systemKey: null }],
    });
    tx.listFrequentCategoriesAction.mockResolvedValue({ ok: true, data: [] });
    mind.getMindfulSettingsAction.mockResolvedValue({
      ok: true,
      data: { enabled: true, thresholdCents: 10000, pauseMinutes: 1440 },
    });
  });

  it("opens the detail of a transaction when its row is selected", async () => {
    tx.listTransactionsAction.mockResolvedValue(page([item()]));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Ver detalle de Comida/ }));

    const dialog = await screen.findByRole("dialog", { name: "Detalle de la transacción" });
    expect(within(dialog).getByText("Compras de la semana")).toBeInTheDocument();
    expect(within(dialog).getByText("BCP Ahorros")).toBeInTheDocument();
  });

  it("goes back to the same list when the detail is closed", async () => {
    tx.listTransactionsAction.mockResolvedValue(page([item(), item({ categoryName: "Transporte" })]));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Ver detalle de Comida/ }));
    await user.click(await screen.findByRole("button", { name: "Cerrar" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: /Ver detalle de Transporte/ })).toBeInTheDocument();
    // Opening the detail does not ask the server again.
    expect(tx.listTransactionsAction).toHaveBeenCalledTimes(1);
  });

  it("edits from the detail: the form opens with the data and the detail closes", async () => {
    tx.listTransactionsAction.mockResolvedValue(page([item()]));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Ver detalle de Comida/ }));
    await user.click(await screen.findByRole("button", { name: "Editar" }));

    expect(await screen.findByRole("heading", { name: "Editar transacción" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Detalle de la transacción" })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText("Monto (S/)")).toHaveValue("126.80"));
  });

  it("deletes from the detail after confirming", async () => {
    const one = item();
    tx.listTransactionsAction.mockResolvedValue(page([one]));
    tx.deleteTransactionAction.mockResolvedValue({ ok: true, data: null });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Ver detalle de Comida/ }));
    await user.click(await screen.findByRole("button", { name: "Eliminar" }));
    expect(await screen.findByRole("heading", { name: "Eliminar transacción" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Eliminar" }));

    await waitFor(() => expect(tx.deleteTransactionAction).toHaveBeenCalledWith(one.id));
  });

  it("does not offer to edit a balance adjustment from its detail", async () => {
    tx.listTransactionsAction.mockResolvedValue(
      page([item({ isAdjustment: true, type: "income", categoryName: "Calibración", note: null })]),
    );
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Ver detalle de Calibración/ }));

    expect(await screen.findByText("Ajuste de saldo")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Eliminar" })).toBeInTheDocument();
  });

  it("keeps the row menu working", async () => {
    tx.listTransactionsAction.mockResolvedValue(page([item()]));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Acciones de Comida/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Editar" }));

    expect(await screen.findByRole("heading", { name: "Editar transacción" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Detalle de la transacción" })).not.toBeInTheDocument();
  });
});
