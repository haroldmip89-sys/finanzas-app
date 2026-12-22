import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const cl = vi.hoisted(() => ({
  pendingClosingsAction: vi.fn(),
  closePeriodAction: vi.fn(),
}));
const pg = vi.hoisted(() => ({ getPiggySettingsAction: vi.fn(), virtualBalanceAction: vi.fn() }));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn(), accountUsageAction: vi.fn() }));
const confetti = vi.hoisted(() => ({ celebrate: vi.fn() }));
vi.mock("../actions/closings.actions", () => cl);
vi.mock("@/modules/piggy/actions/piggy.actions", () => pg);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("@/lib/confetti", () => confetti);
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { ClosingDialog } from "./closing-dialog";
import { PendingClosingCard } from "./pending-closing-card";

const ok = <T,>(data: T) => ({ ok: true as const, data });
const aid = (n: number) => `11111111-1111-4111-8111-11111111111${n}`;
const accounts = [
  { id: aid(1), name: "BCP", type: "bank", color: "blue", archivedAt: null, balanceCents: 100000, includeInAvailable: true },
  { id: aid(2), name: "Ahorros", type: "bank", color: "green", archivedAt: null, balanceCents: 25000 },
  { id: aid(3), name: "Visa", type: "card", color: "red", archivedAt: null, balanceCents: -5000 },
];
const closingItem = (overrides: Record<string, unknown> = {}) => ({
  id: "22222222-2222-4222-8222-222222222222",
  userId: "u",
  periodFrom: "2026-11-01",
  periodTo: "2026-11-30",
  startDay: 1,
  incomeCents: 250000,
  expenseCents: 190000,
  balanceCents: 60000,
  reservedCents: 40000,
  unreservedCents: 20000,
  sourceAccountId: aid(1),
  piggyAccountId: aid(2),
  transferId: "33333333-3333-4333-8333-333333333333",
  seenAt: null,
  notificationDismissedAt: null,
  revertedAt: null,
  createdAt: new Date("2026-12-01T10:00:00Z"),
  ...overrides,
});

const settings = (overrides: Record<string, unknown> = {}) => ({
  piggyEnabled: true,
  piggyKind: "account",
  piggyAccountId: aid(2),
  closingEnabled: true,
  closingEnabledAt: "2026-10-01",
  ...overrides,
});
const pending = (balanceCents: number, count = 1) =>
  ok({ pendingCount: count, next: { from: "2026-11-01", to: "2026-11-30", incomeCents: 250000, expenseCents: 250000 - balanceCents, balanceCents } });

function renderWith(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{node}</QueryClientProvider>);
}

describe("ClosingDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pg.getPiggySettingsAction.mockResolvedValue(ok(settings()));
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    acc.accountUsageAction.mockResolvedValue(ok([]));
    pg.virtualBalanceAction.mockResolvedValue(ok(0));
    cl.pendingClosingsAction.mockResolvedValue(pending(60000));
    cl.closePeriodAction.mockResolvedValue(ok(closingItem()));
  });

  it("shows the period, the income, the expenses and the balance", async () => {
    renderWith(<ClosingDialog open onClose={vi.fn()} />);

    expect(await screen.findByRole("heading", { name: "Cierre del período" })).toBeInTheDocument();
    expect(screen.getByText(/1 nov a 30 nov/)).toBeInTheDocument();
    expect(screen.getByText("S/ 2,500.00")).toBeInTheDocument();
    expect(screen.getByText("S/ 1,900.00")).toBeInTheDocument();
    expect(screen.getAllByText("S/ 600.00").length).toBeGreaterThan(0);
  });

  it("shows how much is left without reserving as the person types, and cannot go over the balance", async () => {
    const user = userEvent.setup();
    renderWith(<ClosingDialog open onClose={vi.fn()} />);
    const amount = await screen.findByLabelText(/Importe a reservar/);

    await user.type(amount, "400");
    const totals = screen.getByLabelText("Total del cierre");
    expect(within(totals).getByText("S/ 400.00")).toBeInTheDocument();
    expect(within(totals).getByText("S/ 200.00")).toBeInTheDocument();

    await user.clear(amount);
    await user.type(amount, "700");
    expect(await screen.findByText("No puedes reservar más que tu balance positivo.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cerrar período" })).toBeDisabled();
  });

  it("offers the accounts that can send the money, not the piggy bank and not a card", async () => {
    renderWith(<ClosingDialog open onClose={vi.fn()} />);

    const group = await screen.findByRole("radiogroup", { name: "Reservar desde" });

    expect(within(group).getAllByRole("radio").map((r) => r.textContent)).toEqual(["BCP"]);
  });

  it("closes with the reserved amount and the account, and celebrates the reservation", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWith(<ClosingDialog open onClose={onClose} />);
    await user.type(await screen.findByLabelText(/Importe a reservar/), "400");

    await user.click(screen.getByRole("button", { name: "Cerrar período" }));

    await waitFor(() =>
      expect(cl.closePeriodAction).toHaveBeenCalledWith({ from: "2026-11-01", reservedCents: 40000, sourceAccountId: aid(1) }),
    );
    expect(confetti.celebrate).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalled();
  });

  it("can close without reserving anything, and then it sends no account", async () => {
    const user = userEvent.setup();
    renderWith(<ClosingDialog open onClose={vi.fn()} />);
    await screen.findByLabelText(/Importe a reservar/);

    await user.click(screen.getByRole("button", { name: "Cerrar período" }));

    await waitFor(() =>
      expect(cl.closePeriodAction).toHaveBeenCalledWith({ from: "2026-11-01", reservedCents: 0, sourceAccountId: null }),
    );
    expect(confetti.celebrate).not.toHaveBeenCalled();
  });

  it("with a zero or negative balance it does not offer to reserve and says it calmly", async () => {
    cl.pendingClosingsAction.mockResolvedValue(pending(-5000));
    renderWith(<ClosingDialog open onClose={vi.fn()} />);

    expect(await screen.findByText(/no dejó balance positivo/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Importe a reservar/)).not.toBeInTheDocument();
    expect(screen.getByText("−S/ 50.00")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cerrar período" })).toBeEnabled();
  });

  it("without the piggy bank it explains that it can be turned on, and still closes", async () => {
    pg.getPiggySettingsAction.mockResolvedValue(ok(settings({ piggyEnabled: false, piggyAccountId: null })));
    renderWith(<ClosingDialog open onClose={vi.fn()} />);

    expect(await screen.findByText(/Activa la Alcancía en Ajustes/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Importe a reservar/)).not.toBeInTheDocument();
  });

  it("keeps it open and shows the error when closing fails", async () => {
    cl.closePeriodAction.mockResolvedValue({ ok: false, error: { code: "VALIDATION", message: "La cuenta de origen no tiene saldo suficiente para reservar ese importe." } });
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWith(<ClosingDialog open onClose={onClose} />);
    await screen.findByLabelText(/Importe a reservar/);

    await user.click(screen.getByRole("button", { name: "Cerrar período" }));

    expect(await screen.findByText(/no tiene saldo suficiente/)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("PendingClosingCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pg.getPiggySettingsAction.mockResolvedValue(ok(settings()));
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    acc.accountUsageAction.mockResolvedValue(ok([]));
    cl.pendingClosingsAction.mockResolvedValue(pending(60000, 3));
  });

  it("shows a discreet card with the period and how many more are waiting, and opens the closing", async () => {
    const user = userEvent.setup();
    renderWith(<PendingClosingCard />);

    const card = await screen.findByRole("region", { name: "Cierra tu período" });
    expect(card).toHaveTextContent("1 nov a 30 nov");
    expect(card).toHaveTextContent("Hay 2 períodos más por cerrar.");
    expect(card.querySelector('svg[data-pose="celebrating"]')).toBeInTheDocument();

    await user.click(within(card).getByRole("button", { name: "Revisar y cerrar" }));
    expect(await screen.findByRole("heading", { name: "Cierre del período" })).toBeInTheDocument();
  });

  it("shows nothing when there is no period waiting", async () => {
    cl.pendingClosingsAction.mockResolvedValue(ok({ pendingCount: 0, next: null }));
    renderWith(<PendingClosingCard />);

    await waitFor(() => expect(cl.pendingClosingsAction).toHaveBeenCalled());
    expect(screen.queryByRole("region", { name: "Cierra tu período" })).not.toBeInTheDocument();
  });

  it("shows nothing, and asks for nothing, while the history is off", async () => {
    pg.getPiggySettingsAction.mockResolvedValue(ok(settings({ closingEnabled: false })));
    renderWith(<PendingClosingCard />);

    await waitFor(() => expect(pg.getPiggySettingsAction).toHaveBeenCalled());
    expect(cl.pendingClosingsAction).not.toHaveBeenCalled();
    expect(screen.queryByRole("region", { name: "Cierra tu período" })).not.toBeInTheDocument();
  });
});

describe("ClosingDialog with the virtual piggy bank", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pg.getPiggySettingsAction.mockResolvedValue(ok(settings({ piggyKind: "virtual", piggyAccountId: null })));
    pg.virtualBalanceAction.mockResolvedValue(ok(0));
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    acc.accountUsageAction.mockResolvedValue(ok([]));
    cl.pendingClosingsAction.mockResolvedValue(pending(60000));
    cl.closePeriodAction.mockResolvedValue(ok(closingItem({ reservedVirtual: true, sourceAccountId: null, piggyAccountId: null, transferId: null })));
  });

  it("asks only for the amount: no account to choose, and sends no account", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWith(<ClosingDialog open onClose={onClose} />);

    await user.type(await screen.findByLabelText(/Importe a reservar/), "400");
    expect(screen.queryByRole("radiogroup", { name: "Reservar desde" })).not.toBeInTheDocument();
    expect(screen.getByText(/el dinero no se mueve/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cerrar período" }));

    await waitFor(() =>
      expect(cl.closePeriodAction).toHaveBeenCalledWith({ from: "2026-11-01", reservedCents: 40000, sourceAccountId: null }),
    );
    expect(onClose).toHaveBeenCalled();
  });

  it("does not let reserve more than the money available", async () => {
    const user = userEvent.setup();
    // 95000 is available; the balance of the period is 100000.
    cl.pendingClosingsAction.mockResolvedValue(pending(100000));
    renderWith(<ClosingDialog open onClose={vi.fn()} />);

    await user.type(await screen.findByLabelText(/Importe a reservar/), "960");

    expect(await screen.findByText("El importe supera tu dinero disponible.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cerrar período" })).toBeDisabled();
  });
});
