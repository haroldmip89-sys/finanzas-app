import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn() }));
const bud = vi.hoisted(() => ({ listBudgetsAction: vi.fn() }));
const tx = vi.hoisted(() => ({ listTransactionsAction: vi.fn() }));
const cat = vi.hoisted(() => ({ listCategoriesAction: vi.fn() }));
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("@/modules/budgets/actions/budgets.actions", () => bud);
vi.mock("@/modules/transactions/actions/transactions.actions", () => tx);
vi.mock("@/modules/categories/actions/categories.actions", () => cat);

import { GET_STARTED_DISMISSED_KEY } from "../constants/guide";
import { GetStartedCard } from "./get-started-card";

const ok = <T,>(data: T) => ({ ok: true as const, data });

function setup({ accountBalance = 0, budgets = 0, categories = 3 } = {}) {
  cat.listCategoriesAction.mockResolvedValue(
    ok(Array.from({ length: categories }, (_, i) => ({ id: `c${i}`, name: `Categoría ${i}`, kind: "expense", icon: null, archivedAt: null, systemKey: null }))),
  );
  acc.listAccountsAction.mockResolvedValue(
    ok(
      accountBalance
        ? [{ id: "a1", name: "BCP", type: "bank", initialBalanceCents: accountBalance, archivedAt: null, includeInAvailable: true, balanceCents: accountBalance }]
        : [],
    ),
  );
  bud.listBudgetsAction.mockResolvedValue(
    ok({
      month: "2026-12",
      items: Array.from({ length: budgets }, (_, i) => ({ id: `b${i}`, amountCents: 1000, spentCents: 0 })),
      unbudgeted: [],
      totals: { budgetedCents: 0, spentCents: 0, remainingCents: 0 },
      previousMonthHasBudgets: false,
    }),
  );
  tx.listTransactionsAction.mockResolvedValue(
    ok({ items: [], total: 0, page: 1, pageSize: 1, totals: { incomeCents: 0, expenseCents: 0 } }),
  );
}

function renderCard() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <GetStartedCard />
    </QueryClientProvider>,
  );
}

describe("GetStartedCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("shows the progress and the next step of a new person, with its button", async () => {
    setup();
    renderCard();

    const card = await screen.findByRole("region", { name: "Empieza aquí" });

    expect(card).toHaveTextContent("1 de 3 pasos");
    expect(card).toHaveTextContent("Crea tus cuentas con su saldo");
    expect(screen.getByRole("link", { name: "Ir a Cuentas" })).toHaveAttribute("href", "/accounts");
  });

  it("moves to the next step as the data appears", async () => {
    setup({ accountBalance: 80000 });
    renderCard();

    const card = await screen.findByRole("region", { name: "Empieza aquí" });

    expect(card).toHaveTextContent("2 de 3 pasos");
    expect(card).toHaveTextContent("Asigna tu presupuesto del mes");
    expect(screen.getByRole("link", { name: "Ir a Presupuestos" })).toHaveAttribute("href", "/analysis");
  });

  it("is not there once the accounts and the budget are done", async () => {
    setup({ accountBalance: 80000, budgets: 1 });
    const { container } = renderCard();

    await vi.waitFor(() => expect(tx.listTransactionsAction).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(container).toBeEmptyDOMElement();
  });

  it("hides with Ahora no, only on this device and nothing else", async () => {
    setup();
    const user = userEvent.setup();
    const { container } = renderCard();
    await screen.findByRole("region", { name: "Empieza aquí" });

    await user.click(screen.getByRole("button", { name: "Ahora no" }));

    expect(container).toBeEmptyDOMElement();
    expect(window.localStorage.getItem(GET_STARTED_DISMISSED_KEY)).toBe("1");
  });

  it("shows nothing while loading or when the data fails, so it never gets in the way", async () => {
    setup();
    acc.listAccountsAction.mockResolvedValue({ ok: false, error: { code: "INTERNAL", message: "Ocurrió un error inesperado." } });
    const { container } = renderCard();

    expect(container).toBeEmptyDOMElement();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(container).toBeEmptyDOMElement();
  });
});
