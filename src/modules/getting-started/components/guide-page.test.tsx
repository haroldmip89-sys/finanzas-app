import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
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

import { GET_STARTED_DISMISSED_KEY, GET_STARTED_OPTIONAL_KEY } from "../constants/guide";
import { GuidePage } from "./guide-page";

const ok = <T,>(data: T) => ({ ok: true as const, data });
const account = (balanceCents: number) => ({
  id: crypto.randomUUID(),
  name: "Cuenta",
  type: "bank",
  initialBalanceCents: balanceCents,
  archivedAt: null,
  includeInAvailable: true,
  balanceCents,
});

function setup({ accounts = [] as ReturnType<typeof account>[], budgets = 0, transactions = 0, categories = 3 } = {}) {
  cat.listCategoriesAction.mockResolvedValue(
    ok(Array.from({ length: categories }, (_, i) => ({ id: `c${i}`, name: `Categoría ${i}`, kind: "expense", icon: null, archivedAt: null, systemKey: null }))),
  );
  acc.listAccountsAction.mockResolvedValue(ok(accounts));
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
    ok({ items: [], total: transactions, page: 1, pageSize: 1, totals: { incomeCents: 0, expenseCents: 0 } }),
  );
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <GuidePage />
    </QueryClientProvider>,
  );
}

describe("GuidePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("shows the essential steps in order, then the daily one, with a line each", async () => {
    setup();
    renderPage();

    const essential = await screen.findByRole("region", { name: "Para empezar" });
    const titles = within(essential)
      .getAllByRole("listitem")
      .map((li) => li.querySelector("button")?.textContent);

    expect(titles[0]).toContain("Crea tus cuentas con su saldo");
    expect(titles[1]).toContain("Revisa tus categorías");
    expect(titles[2]).toContain("Asigna tu presupuesto del mes");
    expect(within(screen.getByRole("region", { name: "Cada día" })).getByText("Anota tus gastos e ingresos")).toBeInTheDocument();
    expect(screen.getByText("Efectivo, banco o billetera, con lo que tienes hoy en cada una.")).toBeInTheDocument();
  });

  it("shows the progress of the steps the app needs, from the data", async () => {
    setup({ accounts: [account(50000)] });
    renderPage();

    expect(await screen.findByText("2 de 3 pasos")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "2 de 3 pasos" })).toHaveAttribute("aria-valuenow", "67");
    // The accounts (they have a balance) and the categories (the base ones are there).
    expect(screen.getAllByText("Hecho")).toHaveLength(2);
  });

  it("does not count an account without balance nor a budget of another month", async () => {
    setup({ accounts: [account(0)] });
    renderPage();

    expect(await screen.findByText("1 de 3 pasos")).toBeInTheDocument();
    // Only the categories are done: nobody has to add one, the base ones come with the app.
    expect(screen.getAllByText("Hecho")).toHaveLength(1);
  });

  it("opens a step with a tap: two lines more and the button to its screen", async () => {
    setup();
    const user = userEvent.setup();
    renderPage();
    const step = await screen.findByRole("button", { name: /Asigna tu presupuesto del mes/ });

    expect(step).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Ir a Presupuestos" })).not.toBeInTheDocument();

    await user.click(step);

    expect(step).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Ir a Presupuestos" })).toHaveAttribute("href", "/budgets");
    expect(screen.getByText(/te dice cuánto te queda por gastar/)).toBeInTheDocument();
  });

  it("keeps the optional steps folded until asked", async () => {
    setup();
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole("region", { name: "Para empezar" });

    expect(screen.queryByText("Ponte una meta de ahorro")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ver lo opcional" }));

    const optional = screen.getByRole("region", { name: "Cuando quieras" });
    expect(within(optional).getAllByRole("listitem")).toHaveLength(3);
    expect(within(optional).getByText("Ponte una meta de ahorro")).toBeInTheDocument();
    expect(within(optional).getByText("Agrega tus tarjetas de crédito")).toBeInTheDocument();
    expect(within(optional).getByText("Calibra o transfiere entre tus cuentas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ocultar lo opcional" })).toBeInTheDocument();
  });

  it("has the pig with money in the header and a link to the frequently asked questions", async () => {
    setup({ accounts: [], budgets: 0, transactions: 0 });
    const { container } = renderPage();

    expect(await screen.findByRole("link", { name: /preguntas frecuentes/ })).toHaveAttribute("href", "/faq");
    expect(container.querySelector('header svg[data-pose="rich"]')).toBeInTheDocument();
  });

  it("celebrates when the accounts and the budget are done", async () => {
    setup({ accounts: [account(100)], budgets: 1, transactions: 3 });
    renderPage();

    expect(await screen.findByText("¡Listo para empezar!")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Yupi con gafas de sol y gorra" })).toBeInTheDocument();
    expect(screen.queryByText(/de 3 pasos/)).not.toBeInTheDocument();
  });

  it("brings back the card of Inicio when it was hidden", async () => {
    setup();
    window.localStorage.setItem(GET_STARTED_DISMISSED_KEY, "1");
    renderPage();
    await screen.findByRole("region", { name: "Para empezar" });

    expect(window.localStorage.getItem(GET_STARTED_DISMISSED_KEY)).toBe("0");
  });

  it("shows a retryable error", async () => {
    setup();
    acc.listAccountsAction.mockResolvedValueOnce({ ok: false, error: { code: "INTERNAL", message: "Ocurrió un error inesperado." } });
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("Ocurrió un error inesperado.")).toBeInTheDocument();
    setup({ accounts: [account(100)] });
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("2 de 3 pasos")).toBeInTheDocument();
  });

  it("marks the categories as done without adding any: the base ones are enough", async () => {
    setup({ categories: 12 });
    renderPage();

    const essential = await screen.findByRole("region", { name: "Para empezar" });
    const categories = within(essential).getByRole("button", { name: /Revisa tus categorías/ });

    expect(categories).toHaveTextContent("Hecho");
  });

  it("asks again for the categories only when none are left", async () => {
    setup({ categories: 0 });
    renderPage();

    const essential = await screen.findByRole("region", { name: "Para empezar" });

    expect(within(essential).getByRole("button", { name: /Revisa tus categorías/ })).not.toHaveTextContent("Hecho");
  });

  describe("the optional steps, marked by hand", () => {
    async function openOptional(user: ReturnType<typeof userEvent.setup>) {
      await screen.findByRole("region", { name: "Para empezar" });
      await user.click(screen.getByRole("button", { name: "Ver lo opcional" }));
      return screen.getByRole("region", { name: "Cuando quieras" });
    }

    it("start unmarked, with a button to mark them as done", async () => {
      setup();
      const user = userEvent.setup();
      renderPage();
      const optional = await openOptional(user);

      await user.click(within(optional).getByRole("button", { name: /Ponte una meta de ahorro/ }));

      expect(within(optional).queryByText("Hecho")).not.toBeInTheDocument();
      expect(within(optional).getByRole("button", { name: "Marcar como hecho" })).toBeInTheDocument();
    });

    it("show Hecho once the person marks one, and it can be undone", async () => {
      setup();
      const user = userEvent.setup();
      renderPage();
      const optional = await openOptional(user);
      const goals = within(optional).getByRole("button", { name: /Ponte una meta de ahorro/ });
      await user.click(goals);

      await user.click(within(optional).getByRole("button", { name: "Marcar como hecho" }));

      expect(goals).toHaveTextContent("Hecho");
      expect(within(optional).getAllByText("Hecho")).toHaveLength(1);
      await user.click(within(optional).getByRole("button", { name: "Quitar la marca" }));
      expect(goals).not.toHaveTextContent("Hecho");
    });

    it("are remembered on this device and not in the database", async () => {
      setup();
      const user = userEvent.setup();
      renderPage();
      const optional = await openOptional(user);
      await user.click(within(optional).getByRole("button", { name: /Agrega tus tarjetas de crédito/ }));

      await user.click(within(optional).getByRole("button", { name: "Marcar como hecho" }));

      expect(JSON.parse(window.localStorage.getItem(GET_STARTED_OPTIONAL_KEY) ?? "[]")).toEqual(["cards"]);
    });

    it("come back marked in a new visit", async () => {
      setup();
      window.localStorage.setItem(GET_STARTED_OPTIONAL_KEY, JSON.stringify(["adjust"]));
      const user = userEvent.setup();
      renderPage();
      const optional = await openOptional(user);

      expect(within(optional).getByRole("button", { name: /Calibra o transfiere/ })).toHaveTextContent("Hecho");
      expect(within(optional).getByRole("button", { name: /Ponte una meta/ })).not.toHaveTextContent("Hecho");
    });

    it("never change the progress of the steps the app needs", async () => {
      setup();
      const user = userEvent.setup();
      renderPage();
      const optional = await openOptional(user);
      await user.click(within(optional).getByRole("button", { name: /Ponte una meta de ahorro/ }));

      await user.click(within(optional).getByRole("button", { name: "Marcar como hecho" }));

      expect(screen.getByText("1 de 3 pasos")).toBeInTheDocument();
    });

    it("only the optional steps have the button, not the essential ones", async () => {
      setup();
      const user = userEvent.setup();
      renderPage();
      const essential = await screen.findByRole("region", { name: "Para empezar" });

      await user.click(within(essential).getByRole("button", { name: /Crea tus cuentas con su saldo/ }));

      expect(within(essential).queryByRole("button", { name: "Marcar como hecho" })).not.toBeInTheDocument();
    });
  });
});
