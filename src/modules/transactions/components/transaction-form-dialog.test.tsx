import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const tx = vi.hoisted(() => ({
  createTransactionAction: vi.fn(),
  updateTransactionAction: vi.fn(),
  listFrequentCategoriesAction: vi.fn(),
  listTransactionsAction: vi.fn(),
}));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn(), accountUsageAction: vi.fn() }));
const cat = vi.hoisted(() => ({ listCategoriesAction: vi.fn() }));
vi.mock("../actions/transactions.actions", () => tx);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("@/modules/categories/actions/categories.actions", () => cat);
vi.mock("@/modules/mindful-purchase/components/large-purchase-hint", () => ({ LargePurchaseHint: () => null }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import type { TransactionListItem } from "../types/transaction.types";
import { TransactionFormDialog } from "./transaction-form-dialog";

const ok = <T,>(data: T) => ({ ok: true as const, data });
const cid = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
const aid = (n: number) => `11111111-1111-4111-8111-11111111111${n}`;

const categories = ["Comida", "Transporte", "Ocio", "Salud", "Ropa", "Casa", "Mascotas"].map((name, i) => ({
  id: cid(i + 1),
  name,
  kind: "expense",
  icon: "tag",
  archivedAt: null,
  systemKey: null,
}));
const accounts = [
  { id: aid(1), name: "BCP", type: "bank", color: "blue", archivedAt: null, balanceCents: 0 },
  { id: aid(2), name: "Yape", type: "wallet", color: "pink", archivedAt: null, balanceCents: 0 },
  { id: aid(3), name: "Efectivo", type: "cash", color: "green", archivedAt: null, balanceCents: 0 },
];

const existing: TransactionListItem = {
  id: "22222222-2222-4222-8222-222222222222",
  type: "expense",
  amountCents: 1500,
  date: "2026-11-10",
  note: null,
  accountId: aid(1),
  accountName: "BCP",
  categoryId: cid(7),
  categoryName: "Mascotas",
  categoryIcon: "tag",
  isAdjustment: false,
};

function renderDialog(transaction?: TransactionListItem) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TransactionFormDialog open transaction={transaction} onClose={vi.fn()} />
    </QueryClientProvider>,
  );
}

describe("TransactionFormDialog account and category pickers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    // Efectivo is the most used, then Yape.
    acc.accountUsageAction.mockResolvedValue(
      ok([
        { accountId: aid(3), uses: 9 },
        { accountId: aid(2), uses: 4 },
        { accountId: aid(1), uses: 0 },
      ]),
    );
    cat.listCategoriesAction.mockResolvedValue(ok(categories));
    tx.listFrequentCategoriesAction.mockResolvedValue(
      ok(categories.slice(0, 6).map((c) => ({ id: c.id, name: c.name, icon: c.icon, uses: 3 }))),
    );
    tx.listTransactionsAction.mockResolvedValue(ok({ items: [], total: 0, page: 1, pageSize: 20, totals: { incomeCents: 0, expenseCents: 0 } }));
    tx.createTransactionAction.mockResolvedValue(ok({}));
    tx.updateTransactionAction.mockResolvedValue(ok({}));
  });

  it("shows the accounts as buttons, the most used first", async () => {
    renderDialog();

    const group = await screen.findByRole("radiogroup", { name: "Cuenta" });
    await waitFor(() =>
      expect(within(group).getAllByRole("radio").map((r) => r.textContent)).toEqual(["Efectivo", "Yape", "BCP"]),
    );
  });

  it("paints the chosen account with its colour", async () => {
    const user = userEvent.setup();
    renderDialog();
    const group = await screen.findByRole("radiogroup", { name: "Cuenta" });

    await user.click(await within(group).findByRole("radio", { name: "Yape" }));

    expect(within(group).getByRole("radio", { name: "Yape" })).toHaveClass("bg-account-pink");
  });

  it("when editing, shows the same category tiles with the current category among them, chosen", async () => {
    renderDialog(existing);

    const group = await screen.findByRole("radiogroup", { name: "Categorías más usadas" });
    // Mascotas is not among the six most used: it is added to the tiles and it is the chosen one.
    const current = await within(group).findByRole("radio", { name: "Mascotas" });
    expect(current).toHaveAttribute("aria-checked", "true");
    expect(within(group).getByRole("button", { name: "Más…" })).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: /Categoría/ })).not.toBeInTheDocument();
  });

  it("when editing, can pick another tile and save it", async () => {
    const user = userEvent.setup();
    renderDialog(existing);
    const group = await screen.findByRole("radiogroup", { name: "Categorías más usadas" });

    await user.click(await within(group).findByRole("radio", { name: "Transporte" }));
    await user.click(screen.getByRole("button", { name: /Guardar/ }));

    await waitFor(() =>
      expect(tx.updateTransactionAction).toHaveBeenCalledWith(existing.id, expect.objectContaining({ categoryId: cid(2) })),
    );
  });

  it("when editing, 'Más…' opens the full list as when creating", async () => {
    const user = userEvent.setup();
    renderDialog(existing);

    await user.click(await screen.findByRole("button", { name: "Más…" }));

    expect(await screen.findByRole("combobox")).toBeInTheDocument();
  });

  it("the account of the transaction being edited is the chosen one", async () => {
    renderDialog(existing);
    const group = await screen.findByRole("radiogroup", { name: "Cuenta" });

    expect(await within(group).findByRole("radio", { name: "BCP" })).toHaveAttribute("aria-checked", "true");
  });
});
