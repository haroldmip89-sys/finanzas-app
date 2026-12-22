import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn() }));
const bud = vi.hoisted(() => ({ listBudgetsAction: vi.fn() }));
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("@/modules/budgets/actions/budgets.actions", () => bud);

import { AvailableMoneyCard } from "./available-money-card";

const account = (overrides: Record<string, unknown>) => ({
  id: crypto.randomUUID(),
  name: "Cuenta",
  type: "bank",
  initialBalanceCents: 0,
  archivedAt: null,
  includeInAvailable: true,
  balanceCents: 0,
  ...overrides,
});

const overview = (items: { amountCents: number; spentCents: number }[]) => ({
  ok: true,
  data: {
    month: "2026-11",
    items: items.map((i, n) => ({
      id: `b${n}`,
      categoryId: `c${n}`,
      categoryName: `Cat ${n}`,
      categoryIcon: null,
      ...i,
    })),
    unbudgeted: [],
    totals: { budgetedCents: 0, spentCents: 0, remainingCents: 0 },
    previousMonthHasBudgets: false,
  },
});

function renderCard() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AvailableMoneyCard />
    </QueryClientProvider>,
  );
}

describe("AvailableMoneyCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-15T15:00:00Z"));
    bud.listBudgetsAction.mockResolvedValue(overview([]));
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("without budgets shows the estimate, the label and an orienting per-day figure", async () => {
    acc.listAccountsAction.mockResolvedValue({
      ok: true,
      data: [account({ balanceCents: 166070 })],
    });
    renderCard();

    expect(await screen.findByText(/S\/\s1,660\.70/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Más información sobre Estimado" })).toBeInTheDocument();
    expect(await screen.findByText(/Sin asignar a presupuestos/)).toBeInTheDocument();
    expect(screen.getByText(/hasta el 30 nov 2026/)).toBeInTheDocument();
    expect(screen.getByText(/≈ S\/\s103\.79/)).toBeInTheDocument();
    expect(screen.getByText(/\(orientativo\)/)).toBeInTheDocument();
  });

  it("explains the calculation with reserves and card debt", async () => {
    acc.listAccountsAction.mockResolvedValue({
      ok: true,
      data: [
        account({ balanceCents: 100000 }),
        account({ balanceCents: 50000, includeInAvailable: false }),
        account({ type: "card", balanceCents: -20000 }),
      ],
    });
    const user = userEvent.setup();
    renderCard();

    const toggle = await screen.findByRole("button", { name: "¿Cómo se calculó?" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Saldo en cuentas")).toBeInTheDocument();
    expect(screen.getByText("Reservado")).toBeInTheDocument();
    expect(screen.getByText("Deuda de tarjetas")).toBeInTheDocument();
    expect(screen.getByText("Disponible")).toBeInTheDocument();
  });

  it("states a negative amount calmly and without a per-day figure", async () => {
    acc.listAccountsAction.mockResolvedValue({
      ok: true,
      data: [account({ balanceCents: 10000 }), account({ type: "card", balanceCents: -25000 })],
    });
    renderCard();

    expect(await screen.findByText(/−S\/\s150\.00/)).toBeInTheDocument();
    expect(screen.getByText("Tu deuda de tarjetas supera tu dinero líquido.")).toBeInTheDocument();
    expect(screen.queryByText(/por día/)).not.toBeInTheDocument();
  });

  it("with budgets shows the budget that is pending, not the unassigned money, and no per-day figure", async () => {
    acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 100000 })] });
    bud.listBudgetsAction.mockResolvedValue(
      overview([
        { amountCents: 30000, spentCents: 5000 },
        { amountCents: 10000, spentCents: 15000 },
      ]),
    );
    renderCard();

    expect(await screen.findByText(/Pendiente en presupuestos/)).toBeInTheDocument();
    expect(screen.getByText("S/ 250.00")).toBeInTheDocument();
    // "Sin asignar" shows only when there is no budget; with one it stays in the breakdown.
    expect(screen.queryByText(/Sin asignar a presupuestos/)).not.toBeInTheDocument();
    expect(screen.queryByText("S/ 750.00")).not.toBeInTheDocument();
    expect(screen.queryByText(/por día/)).not.toBeInTheDocument();
    expect(screen.queryByText(/promedio diario/)).not.toBeInTheDocument();
  });

  it("keeps showing the pending budget when it exceeds the available money", async () => {
    acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 20000 })] });
    bud.listBudgetsAction.mockResolvedValue(overview([{ amountCents: 50000, spentCents: 0 }]));
    renderCard();

    expect(await screen.findByText(/Pendiente en presupuestos/)).toBeInTheDocument();
    expect(screen.getByText("S/ 500.00")).toBeInTheDocument();
    expect(screen.queryByText(/Sin asignar a presupuestos/)).not.toBeInTheDocument();
  });

  it("shows neither a per-day nor an unassigned figure while the budgets are unknown", async () => {
    acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 100000 })] });
    bud.listBudgetsAction.mockResolvedValue({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    renderCard();

    expect(await screen.findByRole("button", { name: "Más información sobre Estimado" })).toBeInTheDocument();
    expect(await screen.findByText(/Hasta el 30 nov 2026/)).toBeInTheDocument();
    expect(screen.queryByText(/promedio diario/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Sin asignar/)).not.toBeInTheDocument();
  });

  it("adds the budgets to the explanation", async () => {
    acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 100000 })] });
    bud.listBudgetsAction.mockResolvedValue(overview([{ amountCents: 30000, spentCents: 0 }]));
    const user = userEvent.setup();
    renderCard();

    await user.click(await screen.findByRole("button", { name: "¿Cómo se calculó?" }));

    const detail = document.getElementById("available-money-detail")!;
    expect(within(detail).getByText("Pendiente en presupuestos")).toBeInTheDocument();
    expect(within(detail).getByText("Sin asignar")).toBeInTheDocument();
  });

  it("shows a retryable error when the accounts fail to load", async () => {
    acc.listAccountsAction.mockResolvedValueOnce({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    const user = userEvent.setup();
    renderCard();

    expect(await screen.findByText(/No pudimos calcular tu dinero disponible/)).toBeInTheDocument();

    acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 1000 })] });
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("button", { name: "Más información sobre Estimado" })).toBeInTheDocument();
  });
  describe("hiding the balance", () => {
    it("starts visible and offers to hide it", async () => {
      acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 166070 })] });
      renderCard();

      expect(await screen.findByText(/S\/\s1,660\.70/)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Ocultar saldo" })).toBeInTheDocument();
    });

    it("masks the figure and every amount of the card, with and without budgets", async () => {
      acc.listAccountsAction.mockResolvedValue({
        ok: true,
        data: [account({ balanceCents: 100000 }), account({ type: "card", balanceCents: -20000 })],
      });
      bud.listBudgetsAction.mockResolvedValue(overview([{ amountCents: 30000, spentCents: 5000 }]));
      const user = userEvent.setup();
      const { container } = renderCard();
      await screen.findByText(/Pendiente en presupuestos/);
      await user.click(screen.getByRole("button", { name: "¿Cómo se calculó?" }));

      await user.click(screen.getByRole("button", { name: "Ocultar saldo" }));

      expect(screen.getByRole("button", { name: "Mostrar saldo" })).toBeInTheDocument();
      expect(container.textContent).not.toMatch(/\d[\d,]*\.\d{2}/);
      expect(container.textContent).toContain("S/ ****.**");
      // The estimate icon and the section titles stay.
      expect(screen.getByRole("button", { name: "Más información sobre Estimado" })).toBeInTheDocument();
      expect(screen.getByText("Disponible")).toBeInTheDocument();
    });

    it("masks the per-day figure when there are no budgets", async () => {
      acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 166070 })] });
      const user = userEvent.setup();
      const { container } = renderCard();
      await screen.findByText(/promedio diario estimado/);

      await user.click(screen.getByRole("button", { name: "Ocultar saldo" }));

      expect(container.textContent).not.toMatch(/\d[\d,]*\.\d{2}/);
    });

    it("announces the balance as hidden instead of reading the asterisks", async () => {
      acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 166070 })] });
      const user = userEvent.setup();
      renderCard();
      await screen.findByText(/S\/\s1,660\.70/);

      await user.click(screen.getByRole("button", { name: "Ocultar saldo" }));

      expect(screen.getByLabelText("Saldo oculto")).toBeInTheDocument();
    });

    it("shows everything again and remembers the choice for the next visit", async () => {
      acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 166070 })] });
      const user = userEvent.setup();
      const first = renderCard();
      await screen.findByText(/S\/\s1,660\.70/);

      await user.click(screen.getByRole("button", { name: "Ocultar saldo" }));
      first.unmount();

      renderCard();
      expect(await screen.findByRole("button", { name: "Mostrar saldo" })).toBeInTheDocument();
      expect(screen.queryByText(/S\/\s1,660\.70/)).not.toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Mostrar saldo" }));
      expect(await screen.findByText(/S\/\s1,660\.70/)).toBeInTheDocument();
    });

    it("does not touch the real values: the same balance comes back when shown", async () => {
      acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 123456 })] });
      const user = userEvent.setup();
      renderCard();
      await screen.findByText(/S\/\s1,234\.56/);

      await user.click(screen.getByRole("button", { name: "Ocultar saldo" }));
      await user.click(screen.getByRole("button", { name: "Mostrar saldo" }));

      expect(screen.getByText(/S\/\s1,234\.56/)).toBeInTheDocument();
    });
  });
  describe("the info icon of the estimate", () => {
    const NOTE = /Es una estimación/;

    it("shows only the icon, without the word, and opens a floating note when clicked and closes it when clicked again", async () => {
      acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 100000 })] });
      const user = userEvent.setup();
      renderCard();
      const label = await screen.findByRole("button", { name: "Más información sobre Estimado" });

      expect(screen.queryByText("Estimado")).not.toBeInTheDocument();
      expect(label).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByText(NOTE)).not.toBeInTheDocument();

      await user.click(label);
      expect(await screen.findByText(NOTE)).toBeInTheDocument();
      expect(label).toHaveAttribute("aria-expanded", "true");

      await user.click(label);
      await waitFor(() => expect(screen.queryByText(NOTE)).not.toBeInTheDocument());
    });

    it("does not open on hover", async () => {
      acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 100000 })] });
      const user = userEvent.setup();
      renderCard();

      await user.hover(await screen.findByRole("button", { name: "Más información sobre Estimado" }));

      expect(screen.queryByText(NOTE)).not.toBeInTheDocument();
    });

    it("works with the keyboard", async () => {
      acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 100000 })] });
      const user = userEvent.setup();
      renderCard();
      (await screen.findByRole("button", { name: "Más información sobre Estimado" })).focus();

      await user.keyboard("{Enter}");

      expect(await screen.findByText(NOTE)).toBeInTheDocument();
    });
  });

  it("shows the pig with sunglasses and cap on a coloured gradient", async () => {
    acc.listAccountsAction.mockResolvedValue({ ok: true, data: [account({ balanceCents: 100000 })] });
    bud.listBudgetsAction.mockResolvedValue(overview([]));
    renderCard();

    await screen.findByText(/S\/\s?1,000\.00/);
    const card = screen.getByRole("region", { name: "Dinero disponible" });
    expect(card.querySelector('svg[data-pose="cool"]')).toBeInTheDocument();
    expect(card).toHaveClass("from-surface-money-from", "to-surface-money-to");
  });
});
