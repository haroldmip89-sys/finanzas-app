import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const bud = vi.hoisted(() => ({
  listBudgetsAction: vi.fn(),
  saveBudgetsBulkAction: vi.fn(),
  createBudgetAction: vi.fn(),
  updateBudgetAction: vi.fn(),
  deleteBudgetAction: vi.fn(),
  copyBudgetsFromPreviousMonthAction: vi.fn(),
}));
const cat = vi.hoisted(() => ({ listCategoriesAction: vi.fn() }));
const confetti = vi.hoisted(() => ({ celebrate: vi.fn() }));
const toastMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("../actions/budgets.actions", () => bud);
vi.mock("@/modules/categories/actions/categories.actions", () => cat);
vi.mock("@/lib/confetti", () => confetti);
vi.mock("sonner", () => ({ toast: toastMock }));

import { BudgetsBulkDialog } from "./budgets-bulk-dialog";

const ID = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
const category = (n: number, name: string, extra: Record<string, unknown> = {}) => ({
  id: ID(n),
  name,
  kind: "expense",
  icon: "utensils",
  archivedAt: null,
  systemKey: null,
  ...extra,
});

const overview = (items: { categoryId: string; amountCents: number }[] = []) => ({
  ok: true as const,
  data: {
    month: "2026-12",
    items: items.map((i, n) => ({ id: `b${n}`, categoryName: "x", categoryIcon: null, spentCents: 0, ...i })),
    unbudgeted: [],
    totals: { budgetedCents: 0, spentCents: 0, remainingCents: 0 },
    previousMonthHasBudgets: false,
  },
});

function setup({
  categories = [category(1, "Transporte"), category(2, "Alimentación"), category(3, "Mascotas")],
  budgets = overview(),
} = {}) {
  cat.listCategoriesAction.mockResolvedValue({ ok: true, data: categories });
  bud.listBudgetsAction.mockResolvedValue(budgets);
}

function renderDialog(onClose = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <BudgetsBulkDialog open month="2026-12" onClose={onClose} />
    </QueryClientProvider>,
  );
  return onClose;
}

describe("BudgetsBulkDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists the expense categories with a box each: the base ones in their order, then the person's own", async () => {
    setup();
    renderDialog();

    const list = await screen.findByRole("region", { name: "Categorías de gasto" });
    const names = within(list)
      .getAllByRole("listitem")
      .map((li) => li.textContent);

    expect(names[0]).toContain("Alimentación");
    expect(names[1]).toContain("Transporte");
    expect(names[2]).toContain("Mascotas");
    expect(screen.getByLabelText("Importe de Alimentación")).toHaveValue("");
  });

  it("names the month and leaves out income and system categories", async () => {
    setup({
      categories: [
        category(1, "Alimentación"),
        category(2, "Sueldo", { kind: "income" }),
        category(3, "Ajuste", { systemKey: "adjustment_expense" }),
      ],
    });
    renderDialog();

    expect(await screen.findByRole("heading", { name: /Presupuesto del mes · diciembre 2026/ })).toBeInTheDocument();
    expect(screen.queryByLabelText("Importe de Sueldo")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Importe de Ajuste")).not.toBeInTheDocument();
  });

  it("shows the total below and how many categories have a budget, as the person types", async () => {
    setup();
    const user = userEvent.setup();
    renderDialog();

    await user.type(await screen.findByLabelText("Importe de Alimentación"), "500");
    await user.type(screen.getByLabelText("Importe de Transporte"), "120.50");

    const bar = screen.getByLabelText("Total del presupuesto");
    expect(bar).toHaveTextContent(/S\/\s620\.50/);
    expect(within(bar).getByText("Categorías").nextElementSibling).toHaveTextContent("2");
  });

  it("fills the boxes with the budgets the month already has", async () => {
    setup({ budgets: overview([{ categoryId: ID(2), amountCents: 45000 }]) });
    renderDialog();

    expect(await screen.findByLabelText("Importe de Alimentación")).toHaveValue("450.00");
    expect(screen.getByLabelText("Importe de Transporte")).toHaveValue("");
    expect(screen.getByLabelText("Total del presupuesto")).toHaveTextContent(/S\/\s450\.00/);
  });

  it("can not be saved until there is an amount", async () => {
    setup();
    const user = userEvent.setup();
    renderDialog();
    const save = await screen.findByRole("button", { name: "Guardar presupuesto" });

    expect(save).toBeDisabled();
    expect(screen.getByText("Escribe al menos un importe para guardar.")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Importe de Alimentación"), "10");
    expect(save).toBeEnabled();
  });

  it("saves every box with an amount at once, leaves the empty ones out and celebrates a new budget", async () => {
    setup();
    bud.saveBudgetsBulkAction.mockResolvedValue({ ok: true, data: { saved: 2, created: 2 } });
    const user = userEvent.setup();
    const onClose = renderDialog();

    await user.type(await screen.findByLabelText("Importe de Alimentación"), "500");
    await user.type(screen.getByLabelText("Importe de Mascotas"), "80");
    await user.click(screen.getByRole("button", { name: "Guardar presupuesto" }));

    await waitFor(() =>
      expect(bud.saveBudgetsBulkAction).toHaveBeenCalledWith({
        month: "2026-12",
        entries: [
          { categoryId: ID(2), amountCents: 50000 },
          { categoryId: ID(3), amountCents: 8000 },
        ],
      }),
    );
    expect(toastMock.success).toHaveBeenCalledWith(expect.stringContaining("2 categorías"));
    expect(confetti.celebrate).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalled();
  });

  it("does not celebrate when it only adjusts budgets that already existed", async () => {
    setup({ budgets: overview([{ categoryId: ID(2), amountCents: 45000 }]) });
    bud.saveBudgetsBulkAction.mockResolvedValue({ ok: true, data: { saved: 1, created: 0 } });
    const user = userEvent.setup();
    renderDialog();

    const box = await screen.findByLabelText("Importe de Alimentación");
    await user.clear(box);
    await user.type(box, "600");
    await user.click(screen.getByRole("button", { name: "Guardar presupuesto" }));

    await waitFor(() => expect(bud.saveBudgetsBulkAction).toHaveBeenCalled());
    expect(confetti.celebrate).not.toHaveBeenCalled();
  });

  it("keeps the sheet open and shows the error when saving fails", async () => {
    setup();
    bud.saveBudgetsBulkAction.mockResolvedValue({
      ok: false,
      error: {
        code: "VALIDATION",
        message: "Revisa los datos ingresados.",
        fieldErrors: { categoryId: "La categoría no existe." },
      },
    });
    const user = userEvent.setup();
    const onClose = renderDialog();

    await user.type(await screen.findByLabelText("Importe de Alimentación"), "10");
    await user.click(screen.getByRole("button", { name: "Guardar presupuesto" }));

    expect(await screen.findByText("La categoría no existe.")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(confetti.celebrate).not.toHaveBeenCalled();
  });

  it("explains it when there are no expense categories", async () => {
    setup({ categories: [category(1, "Sueldo", { kind: "income" })] });
    renderDialog();

    expect(await screen.findByText("Aún no tienes categorías de gasto")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a Categorías" })).toHaveAttribute("href", "/categories");
  });

  it("shows a retryable error when the data does not load", async () => {
    cat.listCategoriesAction.mockResolvedValueOnce({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    bud.listBudgetsAction.mockResolvedValue(overview());
    const user = userEvent.setup();
    renderDialog();

    expect(await screen.findByText(/No pudimos cargar tus categorías y presupuestos/)).toBeInTheDocument();
    cat.listCategoriesAction.mockResolvedValue({ ok: true, data: [category(1, "Alimentación")] });
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByLabelText("Importe de Alimentación")).toBeInTheDocument();
  });
});
