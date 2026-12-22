import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const batch = vi.hoisted(() => ({ createEntryBatchAction: vi.fn() }));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn(), accountUsageAction: vi.fn() }));
const cat = vi.hoisted(() => ({ listCategoriesAction: vi.fn() }));
const tx = vi.hoisted(() => ({ listFrequentCategoriesAction: vi.fn(), listTransactionsAction: vi.fn() }));
const toastMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("../actions/entry-batch.actions", () => batch);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("@/modules/categories/actions/categories.actions", () => cat);
vi.mock("@/modules/transactions/actions/transactions.actions", () => tx);
vi.mock("sonner", () => ({ toast: toastMock }));

import { DailySummaryDialog } from "./daily-summary-dialog";

const BCP = "3f1c2b4a-1b2c-4d5e-8f90-1234567890ab";
const YAPE = "44444444-4444-4444-8444-444444444444";
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const expenseNames = ["Comida", "Transporte", "Ocio", "Salud", "Ropa", "Casa"];
const expenseCategories = expenseNames.map((name, i) => ({
  id: id(i + 1),
  name,
  kind: "expense",
  icon: "utensils",
  archivedAt: null,
  systemKey: null,
}));
const SALARY = id(50);
const categories = [
  ...expenseCategories,
  { id: SALARY, name: "Sueldo", kind: "income", icon: "wallet", archivedAt: null, systemKey: null },
];

const accounts = [
  { id: BCP, name: "BCP", type: "bank", color: "blue", archivedAt: null, balanceCents: 0 },
  { id: YAPE, name: "Yape", type: "wallet", color: "pink", archivedAt: null, balanceCents: 0 },
];

function ok<T>(data: T) {
  return { ok: true as const, data };
}

function renderDialog(onClose = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const utils = render(
    <QueryClientProvider client={client}>
      <DailySummaryDialog open onClose={onClose} />
    </QueryClientProvider>,
  );
  return { ...utils, onClose };
}

const dayItem = (isAdjustment = false) => ({
  id: crypto.randomUUID(),
  type: "expense",
  amountCents: 1000,
  date: "2026-11-15",
  note: null,
  accountId: BCP,
  accountName: "BCP",
  categoryId: id(1),
  categoryName: "Comida",
  categoryIcon: "utensils",
  isAdjustment,
});
const dayPage = (items: ReturnType<typeof dayItem>[]) => ({
  items,
  total: items.length,
  page: 1,
  pageSize: 100,
  totals: { incomeCents: 0, expenseCents: 0 },
});

const amountBox = (name: string) => screen.getByRole("textbox", { name: `Importe de ${name}` });

describe("DailySummaryDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-15T15:00:00Z"));
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    acc.accountUsageAction.mockResolvedValue(ok([]));
    cat.listCategoriesAction.mockResolvedValue(ok(categories));
    // Most used first: Transporte, then Comida.
    tx.listFrequentCategoriesAction.mockImplementation(async (type: string) =>
      ok(
        type === "expense"
          ? [expenseCategories[1], expenseCategories[0]].map((c) => ({ id: c.id, name: c.name, icon: c.icon, uses: 5 }))
          : [{ id: SALARY, name: "Sueldo", icon: "wallet", uses: 2 }],
      ),
    );
    tx.listTransactionsAction.mockResolvedValue(ok(dayPage([])));
    batch.createEntryBatchAction.mockResolvedValue(ok({ created: 2, expenseCents: 1850, incomeCents: 0, replayed: false }));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function open() {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const utils = renderDialog();
    await screen.findByRole("radio", { name: "BCP" });
    return { user, ...utils };
  }

  it("shows a button per account, with Gastos first and Ingresos below, and today's date", async () => {
    await open();

    expect(screen.getByRole("radio", { name: "BCP" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Yape" })).toBeInTheDocument();
    const headings = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual(["Gastos", "Ingresos"]);
    expect(screen.getByLabelText("Fecha")).toHaveValue("2026-11-15");
  });

  it("features the four most used categories and reveals the rest with 'Ver todas'", async () => {
    const { user } = await open();
    const expenses = screen.getByRole("region", { name: "Gastos" });

    // Transporte and Comida lead (most used); then the rest by name: Casa, Ocio.
    expect(within(expenses).getAllByRole("textbox").map((b) => b.getAttribute("aria-label"))).toEqual([
      "Importe de Transporte",
      "Importe de Comida",
      "Importe de Casa",
      "Importe de Ocio",
    ]);

    await user.click(within(expenses).getByRole("button", { name: "Ver todas" }));

    expect(within(expenses).getAllByRole("textbox")).toHaveLength(6);
    expect(within(expenses).getByRole("button", { name: "Ver menos" })).toBeInTheDocument();
  });

  it("has no 'Ver todas' when every category is already featured", async () => {
    await open();

    expect(within(screen.getByRole("region", { name: "Ingresos" })).queryByRole("button", { name: "Ver todas" })).not.toBeInTheDocument();
  });

  it("keeps the amounts of each account when switching tabs", async () => {
    const { user } = await open();

    await user.type(amountBox("Comida"), "18.50");
    await user.click(screen.getByRole("radio", { name: "Yape" }));
    expect(amountBox("Comida")).toHaveValue("");
    await user.type(amountBox("Comida"), "5");
    await user.click(screen.getByRole("radio", { name: "BCP" }));

    expect(amountBox("Comida")).toHaveValue("18.50");
  });

  it("totals expenses, incomes and the net balance of all accounts, live", async () => {
    const { user } = await open();

    await user.type(amountBox("Comida"), "18.50");
    await user.type(amountBox("Sueldo"), "100");
    await user.click(screen.getByRole("radio", { name: "Yape" }));
    await user.type(amountBox("Transporte"), "5");

    const totals = screen.getByLabelText("Total del resumen");
    expect(within(totals).getByText("Gastos").nextElementSibling).toHaveTextContent("S/ 23.50");
    expect(within(totals).getByText("Ingresos").nextElementSibling).toHaveTextContent("S/ 100.00");
    expect(within(totals).getByText("Balance neto").nextElementSibling).toHaveTextContent("S/ 76.50");
  });

  it("keeps Guardar resumen disabled and explains why until there is an amount", async () => {
    const { user } = await open();
    const save = screen.getByRole("button", { name: "Guardar resumen" });

    expect(save).toBeDisabled();
    expect(screen.getByText("Escribe al menos un importe para guardar.")).toBeInTheDocument();

    await user.type(amountBox("Comida"), "0");
    expect(save).toBeDisabled();

    await user.clear(amountBox("Comida"));
    await user.type(amountBox("Comida"), "10");
    expect(save).toBeEnabled();
  });

  it("saves one entry per amount across accounts with a single date and a key", async () => {
    const { user, onClose } = await open();

    await user.type(amountBox("Comida"), "18.50");
    await user.type(amountBox("Sueldo"), "100");
    await user.click(screen.getByRole("radio", { name: "Yape" }));
    await user.type(amountBox("Transporte"), "5");
    await user.click(screen.getByRole("button", { name: "Guardar resumen" }));

    await waitFor(() => expect(batch.createEntryBatchAction).toHaveBeenCalledTimes(1));
    const sent = batch.createEntryBatchAction.mock.calls[0][0];
    expect(sent.date).toBe("2026-11-15");
    expect(sent.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/);
    expect(sent.entries).toHaveLength(3);
    expect(sent.entries).toEqual(
      expect.arrayContaining([
        { accountId: BCP, categoryId: id(1), type: "expense", amountCents: 1850 },
        { accountId: BCP, categoryId: SALARY, type: "income", amountCents: 10000 },
        { accountId: YAPE, categoryId: id(2), type: "expense", amountCents: 500 },
      ]),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(toastMock.success).toHaveBeenCalledWith(expect.stringMatching(/Resumen guardado/));
  });

  it("never sends empty, zero or invalid rows", async () => {
    const { user } = await open();

    await user.type(amountBox("Comida"), "10");
    await user.type(amountBox("Transporte"), "0");
    await user.click(screen.getByRole("button", { name: "Guardar resumen" }));

    await waitFor(() => expect(batch.createEntryBatchAction).toHaveBeenCalled());
    expect(batch.createEntryBatchAction.mock.calls[0][0].entries).toHaveLength(1);
  });

  it("uses the date chosen once for every movement", async () => {
    const { user } = await open();

    await user.clear(screen.getByLabelText("Fecha"));
    await user.type(screen.getByLabelText("Fecha"), "2026-11-10");
    await user.type(amountBox("Comida"), "10");
    await user.click(screen.getByRole("button", { name: "Guardar resumen" }));

    await waitFor(() => expect(batch.createEntryBatchAction).toHaveBeenCalled());
    expect(batch.createEntryBatchAction.mock.calls[0][0].date).toBe("2026-11-10");
  });

  it("keeps everything typed and shows the error when saving fails, and retries with the same key", async () => {
    batch.createEntryBatchAction.mockResolvedValueOnce({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    const { user, onClose } = await open();

    await user.type(amountBox("Comida"), "18.50");
    await user.click(screen.getByRole("button", { name: "Guardar resumen" }));

    expect(await screen.findByText("Ocurrió un error inesperado.")).toBeInTheDocument();
    expect(amountBox("Comida")).toHaveValue("18.50");
    expect(onClose).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Guardar resumen" }));

    await waitFor(() => expect(batch.createEntryBatchAction).toHaveBeenCalledTimes(2));
    const [first, second] = batch.createEntryBatchAction.mock.calls.map((c) => c[0].idempotencyKey);
    expect(second).toBe(first);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("uses a new key when the amounts changed after a failed attempt", async () => {
    batch.createEntryBatchAction.mockResolvedValueOnce({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    const { user } = await open();

    await user.type(amountBox("Comida"), "18.50");
    await user.click(screen.getByRole("button", { name: "Guardar resumen" }));
    await screen.findByText("Ocurrió un error inesperado.");
    await user.type(amountBox("Transporte"), "3");
    await user.click(screen.getByRole("button", { name: "Guardar resumen" }));

    await waitFor(() => expect(batch.createEntryBatchAction).toHaveBeenCalledTimes(2));
    const [first, second] = batch.createEntryBatchAction.mock.calls.map((c) => c[0].idempotencyKey);
    expect(second).not.toBe(first);
  });

  it("says so when the summary had already been saved", async () => {
    batch.createEntryBatchAction.mockResolvedValue(ok({ created: 0, expenseCents: 1850, incomeCents: 0, replayed: true }));
    const { user } = await open();

    await user.type(amountBox("Comida"), "18.50");
    await user.click(screen.getByRole("button", { name: "Guardar resumen" }));

    await waitFor(() => expect(toastMock.success).toHaveBeenCalledWith("Este resumen ya estaba guardado."));
  });

  it("sends the order only once on a double click", async () => {
    let release: (value: unknown) => void = () => {};
    batch.createEntryBatchAction.mockImplementation(
      () => new Promise((resolve) => (release = resolve)),
    );
    const { user } = await open();

    await user.type(amountBox("Comida"), "18.50");
    const save = screen.getByRole("button", { name: "Guardar resumen" });
    await user.click(save);
    await user.click(screen.getByRole("button", { name: "Guardando..." }));

    expect(batch.createEntryBatchAction).toHaveBeenCalledTimes(1);
    release(ok({ created: 1, expenseCents: 1850, incomeCents: 0, replayed: false }));
  });

  it("asks for an account first when there are none", async () => {
    acc.listAccountsAction.mockResolvedValue(ok([]));
    renderDialog();

    expect(await screen.findByText("Aún no tienes cuentas")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a Cuentas" })).toHaveAttribute("href", "/accounts");
    expect(screen.queryByRole("button", { name: "Guardar resumen" })).not.toBeInTheDocument();
  });

  it("shows a retryable error when the accounts fail to load", async () => {
    acc.listAccountsAction.mockResolvedValueOnce({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderDialog();

    expect(await screen.findByText(/No pudimos cargar tus cuentas y categorías/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("radio", { name: "BCP" })).toBeInTheDocument();
  });

  describe("the account selector", () => {
    it("paints the chosen account with the colour of that account and the others in a neutral tone", async () => {
      const user = userEvent.setup();
      renderDialog();

      const bcp = await screen.findByRole("radio", { name: "BCP" });
      const yape = screen.getByRole("radio", { name: "Yape" });
      expect(bcp).toHaveAttribute("aria-checked", "true");
      expect(bcp).toHaveClass("bg-account-blue", "text-account-blue-foreground");
      expect(yape).not.toHaveClass("bg-account-pink");

      await user.click(yape);
      expect(yape).toHaveAttribute("aria-checked", "true");
      expect(yape).toHaveClass("bg-account-pink", "text-account-pink-foreground");
      expect(bcp).toHaveAttribute("aria-checked", "false");
    });
  });

  describe("the reminder of what the day already has", () => {
    it("says nothing when the day has no movements", async () => {
      renderDialog();
      await screen.findByRole("radio", { name: "BCP" });

      expect(screen.queryByText(/Ya registraste/)).not.toBeInTheDocument();
    });

    it("reminds the person of one movement today, in singular", async () => {
      tx.listTransactionsAction.mockResolvedValue(ok(dayPage([dayItem()])));
      renderDialog();

      expect(await screen.findByText("Ya registraste 1 movimiento hoy. Revísalo para no repetir gastos.")).toBeInTheDocument();
    });

    it("counts several movements and leaves balance adjustments out", async () => {
      tx.listTransactionsAction.mockResolvedValue(ok(dayPage([dayItem(), dayItem(), dayItem(true)])));
      renderDialog();

      expect(await screen.findByText("Ya registraste 2 movimientos hoy. Revísalos para no repetir gastos.")).toBeInTheDocument();
    });

    it("asks for the movements of the day chosen, and says 'este día' when it is not today", async () => {
      tx.listTransactionsAction.mockImplementation(async (filters: { from: string }) =>
        ok(dayPage(filters.from === "2026-11-10" ? [dayItem(), dayItem()] : [])),
      );
      const user = userEvent.setup();
      renderDialog();
      await screen.findByRole("radio", { name: "BCP" });

      const date = screen.getByLabelText("Fecha");
      await user.clear(date);
      await user.type(date, "2026-11-10");

      expect(await screen.findByText("Ya registraste 2 movimientos este día. Revísalos para no repetir gastos.")).toBeInTheDocument();
      expect(tx.listTransactionsAction).toHaveBeenCalledWith(expect.objectContaining({ from: "2026-11-10", to: "2026-11-10" }));
    });
  });

  describe("the accounts are ordered by use", () => {
    it("puts the most used account first and starts with it", async () => {
      acc.accountUsageAction.mockResolvedValue(ok([{ accountId: YAPE, uses: 8 }, { accountId: BCP, uses: 1 }]));
      renderDialog();

      const group = await screen.findByRole("radiogroup", { name: "Cuentas" });
      await waitFor(() => expect(within(group).getAllByRole("radio").map((r) => r.textContent)).toEqual(["Yape", "BCP"]));
      expect(within(group).getByRole("radio", { name: "Yape" })).toHaveAttribute("aria-checked", "true");
    });
  });
});
