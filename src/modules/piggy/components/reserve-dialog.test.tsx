import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pg = vi.hoisted(() => ({
  getPiggySettingsAction: vi.fn(),
  savePiggySettingsAction: vi.fn(),
  reservePiggyAction: vi.fn(),
  reserveVirtualAction: vi.fn(),
  releaseVirtualAction: vi.fn(),
  virtualBalanceAction: vi.fn(),
  piggyMovementsAction: vi.fn(),
  incomeAccountIdsAction: vi.fn(),
  piggyOverviewAction: vi.fn(),
}));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn(), accountUsageAction: vi.fn() }));
const toastMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("../actions/piggy.actions", () => pg);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("sonner", () => ({ toast: toastMock }));

import { PiggyAccountCard } from "./piggy-account-card";
import { ReserveDialog } from "./reserve-dialog";

const ok = <T,>(data: T) => ({ ok: true as const, data });
const aid = (n: number) => `11111111-1111-4111-8111-11111111111${n}`;
const accounts = [
  { id: aid(1), name: "BCP", type: "bank", color: "blue", archivedAt: null, balanceCents: 100000, includeInAvailable: true, initialBalanceCents: 0 },
  { id: aid(2), name: "Ahorros", type: "bank", color: "green", archivedAt: null, balanceCents: 25000, includeInAvailable: false, initialBalanceCents: 0 },
  { id: aid(3), name: "Visa", type: "card", color: "red", archivedAt: null, balanceCents: -5000, includeInAvailable: true, initialBalanceCents: 0 },
];
const off = { piggyEnabled: false, piggyKind: "account", piggyAccountId: null, closingEnabled: false, closingEnabledAt: null };
const on = { piggyEnabled: true, piggyKind: "account", piggyAccountId: aid(2), closingEnabled: true, closingEnabledAt: "2026-10-01" };

function renderWith(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{node}</QueryClientProvider>);
}

describe("ReserveDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    pg.getPiggySettingsAction.mockResolvedValue(ok(on));
    pg.reservePiggyAction.mockResolvedValue(ok({ id: "t1" }));
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    acc.accountUsageAction.mockResolvedValue(ok([]));
  });

  it("offers the accounts that can send the money: not the piggy bank, not a card", async () => {
    renderWith(<ReserveDialog open onClose={vi.fn()} />);

    const group = await screen.findByRole("radiogroup", { name: "Desde la cuenta" });

    await waitFor(() => expect(within(group).getAllByRole("radio").map((r) => r.textContent)).toEqual(["BCP"]));
    expect(screen.getByRole("heading", { name: "Reservar en la Alcancía" })).toBeInTheDocument();
  });

  it("reserves the amount from the chosen account and closes", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWith(<ReserveDialog open onClose={onClose} />);

    await user.type(await screen.findByLabelText(/Importe/), "250.50");
    await user.click(screen.getByRole("button", { name: "Reservar" }));

    await waitFor(() => expect(pg.reservePiggyAction).toHaveBeenCalledWith({ sourceAccountId: aid(1), amountCents: 25050 }));
    expect(toastMock.success).toHaveBeenCalledWith(expect.stringMatching(/Reservado en tu Alcancía · S\/\s250\.50/));
    expect(onClose).toHaveBeenCalled();
  });

  it("does not let the amount go over the balance of the account, and tells why", async () => {
    const user = userEvent.setup();
    renderWith(<ReserveDialog open onClose={vi.fn()} />);

    await user.type(await screen.findByLabelText(/Importe/), "1500");

    expect(await screen.findByText("El importe supera el saldo de la cuenta.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reservar" })).toBeDisabled();
  });

  it("is disabled until there is an amount", async () => {
    renderWith(<ReserveDialog open onClose={vi.fn()} />);

    expect(await screen.findByRole("button", { name: "Reservar" })).toBeDisabled();
  });

  it("keeps the dialog open and shows the error when the server refuses", async () => {
    pg.reservePiggyAction.mockResolvedValue({ ok: false, error: { code: "VALIDATION", message: "La cuenta de origen no tiene saldo suficiente para reservar ese importe." } });
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWith(<ReserveDialog open onClose={onClose} />);
    await user.type(await screen.findByLabelText(/Importe/), "10");

    await user.click(screen.getByRole("button", { name: "Reservar" }));

    expect(await screen.findByText(/no tiene saldo suficiente/)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("says so when there is no other account to reserve from", async () => {
    acc.listAccountsAction.mockResolvedValue(ok([accounts[1]]));
    renderWith(<ReserveDialog open onClose={vi.fn()} />);

    expect(await screen.findByText("Necesitas otra cuenta con saldo para reservar.")).toBeInTheDocument();
  });
});

describe("PiggyAccountCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    pg.getPiggySettingsAction.mockResolvedValue(ok(on));
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    acc.accountUsageAction.mockResolvedValue(ok([]));
  });

  it("shows the real balance of the account that is the piggy bank, with its drawing, and opens Reservar", async () => {
    const user = userEvent.setup();
    const { container } = renderWith(<PiggyAccountCard onEdit={vi.fn()} onCalibrate={vi.fn()} />);

    const card = await screen.findByRole("region", { name: "Alcancía" });
    // The label floats on the border; name and type of the account are still there.
    expect(card).toHaveTextContent("Alcancía");
    expect(card).toHaveTextContent("Ahorros");
    expect(card).toHaveTextContent(/S\/\s250\.00/);
    expect(card.className).toMatch(/fx-card-gold/);
    expect(container.querySelector("svg.piggy-art")).toBeInTheDocument();

    await user.click(within(card).getByRole("button", { name: "Reservar" }));
    expect(await screen.findByRole("heading", { name: "Reservar en la Alcancía" })).toBeInTheDocument();
  });

  it("hides the amount when the person hides the balance", async () => {
    window.localStorage.setItem("yupi:hide-balance", "1");
    renderWith(<PiggyAccountCard onEdit={vi.fn()} onCalibrate={vi.fn()} />);

    const card = await screen.findByRole("region", { name: "Alcancía" });
    expect(card).toHaveTextContent("S/ ****.**");
    expect(card).not.toHaveTextContent("250.00");
  });

  it("shows nothing while the function is off", async () => {
    pg.getPiggySettingsAction.mockResolvedValue(ok(off));
    renderWith(<PiggyAccountCard onEdit={vi.fn()} onCalibrate={vi.fn()} />);

    await waitFor(() => expect(pg.getPiggySettingsAction).toHaveBeenCalled());
    expect(screen.queryByRole("region", { name: "Alcancía" })).not.toBeInTheDocument();
  });

  it("has the menu with Editar and Calibrar saldo, and no way to archive or delete it", async () => {
    const onEdit = vi.fn();
    const onCalibrate = vi.fn();
    const user = userEvent.setup();
    renderWith(<PiggyAccountCard onEdit={onEdit} onCalibrate={onCalibrate} />);

    const card = await screen.findByRole("region", { name: "Alcancía" });
    await user.click(within(card).getByRole("button", { name: /Acciones de/ }));

    expect(await screen.findByRole("menuitem", { name: "Editar" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Calibrar saldo" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: /Archivar|Eliminar/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: "Editar" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  describe("the virtual piggy bank", () => {
    const virtual = { piggyEnabled: true, piggyKind: "virtual", piggyAccountId: null, closingEnabled: false, closingEnabledAt: null };
    // BCP 100000 is available; Ahorros is out of it; Visa owes 5000: 95000 can be set apart.
    beforeEach(() => {
      pg.getPiggySettingsAction.mockResolvedValue(ok(virtual));
      pg.virtualBalanceAction.mockResolvedValue(ok(30000));
      pg.piggyOverviewAction.mockResolvedValue(ok({ totalCents: 30000, assignedCents: 0, freeCents: 30000 }));
      pg.reserveVirtualAction.mockResolvedValue(ok({ id: "m1" }));
      pg.releaseVirtualAction.mockResolvedValue(ok({ id: "m2" }));
    });

    it("reserves an amount with no account to choose, and says how much is available", async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      renderWith(<ReserveDialog open mode="reserve" onClose={onClose} />);

      expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
      expect(await screen.findByText(/Disponible: S\/\s650\.00/)).toBeInTheDocument();
      await user.type(screen.getByLabelText(/Importe/), "200");
      await user.click(screen.getByRole("button", { name: "Reservar" }));

      await waitFor(() => expect(pg.reserveVirtualAction).toHaveBeenCalledWith({ amountCents: 20000 }));
      expect(pg.reservePiggyAction).not.toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });

    it("does not let reserve more than the money available", async () => {
      const user = userEvent.setup();
      renderWith(<ReserveDialog open mode="reserve" onClose={vi.fn()} />);

      await screen.findByText(/Disponible: S\/\s650\.00/);
      await user.type(screen.getByLabelText(/Importe/), "650.01");

      expect(screen.getByText("El importe supera tu dinero disponible.")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Reservar" })).toBeDisabled();
    });

    it("releases an amount, never more than the piggy bank holds", async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      renderWith(<ReserveDialog open mode="release" onClose={onClose} />);

      expect(await screen.findByRole("heading", { name: "Liberar de la Alcancía" })).toBeInTheDocument();
      expect(await screen.findByText(/Libre en tu Alcancía: S\/\s300\.00/)).toBeInTheDocument();
      await user.type(screen.getByLabelText(/Importe/), "300.01");
      expect(screen.getByText("El importe supera lo que tienes libre en la Alcancía.")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Liberar" })).toBeDisabled();

      await user.clear(screen.getByLabelText(/Importe/));
      await user.type(screen.getByLabelText(/Importe/), "100");
      await user.click(screen.getByRole("button", { name: "Liberar" }));

      await waitFor(() => expect(pg.releaseVirtualAction).toHaveBeenCalledWith({ amountCents: 10000 }));
      expect(onClose).toHaveBeenCalled();
    });

    it("the card shows what is set apart, with Reservar and Liberar, and no menu of account", async () => {
      const user = userEvent.setup();
      renderWith(<PiggyAccountCard onEdit={vi.fn()} onCalibrate={vi.fn()} />);

      const card = await screen.findByRole("region", { name: "Alcancía" });
      expect(card).toHaveTextContent("Reserva virtual");
      expect(await within(card).findByText(/S\/\s300\.00/)).toBeInTheDocument();
      expect(within(card).queryByRole("button", { name: /Acciones de/ })).not.toBeInTheDocument();

      await user.click(within(card).getByRole("button", { name: "Liberar" }));
      expect(await screen.findByRole("heading", { name: "Liberar de la Alcancía" })).toBeInTheDocument();
    });

    it("opens the latest movements in a modal when the card is clicked, and not before", async () => {
      pg.piggyMovementsAction.mockResolvedValue(
        ok([
          { id: "1", kind: "reserve", amountCents: 40000, date: "2026-12-05", note: null, fromClosing: true },
          { id: "2", kind: "release", amountCents: 5000, date: "2026-12-06", note: null, fromClosing: false },
        ]),
      );
      const user = userEvent.setup();
      renderWith(<PiggyAccountCard onEdit={vi.fn()} onCalibrate={vi.fn()} />);

      const card = await screen.findByRole("region", { name: "Alcancía" });
      expect(pg.piggyMovementsAction).not.toHaveBeenCalled();
      await user.click(within(card).getByRole("button", { name: "Ver los movimientos de la Alcancía" }));

      expect(await screen.findByRole("heading", { name: "Movimientos de la Alcancía" })).toBeInTheDocument();
      const list = await screen.findByRole("list", { name: "Movimientos de la Alcancía" });
      expect(within(list).getByText("Reservado")).toBeInTheDocument();
      expect(within(list).getByText("Liberado")).toBeInTheDocument();
      expect(list).toHaveTextContent(/Cierre del período/);
      expect(list).toHaveTextContent(/\+S\/\s400\.00/);
    });

    it("says there are no movements yet when nothing was set apart", async () => {
      pg.piggyMovementsAction.mockResolvedValue(ok([]));
      const user = userEvent.setup();
      renderWith(<PiggyAccountCard onEdit={vi.fn()} onCalibrate={vi.fn()} />);

      await user.click(await screen.findByRole("button", { name: "Ver los movimientos de la Alcancía" }));

      expect(await screen.findByText(/Aún no apartaste dinero/)).toBeInTheDocument();
    });

    it("shows what goals hold and what is free, and releases only the free part", async () => {
      pg.piggyOverviewAction.mockResolvedValue(ok({ totalCents: 30000, assignedCents: 20000, freeCents: 10000 }));
      const user = userEvent.setup();
      renderWith(<PiggyAccountCard onEdit={vi.fn()} onCalibrate={vi.fn()} />);

      const card = await screen.findByRole("region", { name: "Alcancía" });
      expect(await within(card).findByText("En metas")).toBeInTheDocument();
      expect(card).toHaveTextContent(/Libre\s*S\/\s100\.00/);

      await user.click(within(card).getByRole("button", { name: "Liberar" }));
      await user.type(await screen.findByLabelText(/Importe/), "100.01");
      expect(screen.getByText("El importe supera lo que tienes libre en la Alcancía.")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Liberar" })).toBeDisabled();
    });

    it("warns when what goals hold is more than the Alcancía has", async () => {
      pg.piggyOverviewAction.mockResolvedValue(ok({ totalCents: 10000, assignedCents: 30000, freeCents: -20000 }));
      renderWith(<PiggyAccountCard onEdit={vi.fn()} onCalibrate={vi.fn()} />);

      expect(await screen.findByText(/Lo asignado a tus metas supera el dinero de la Alcancía/)).toBeInTheDocument();
    });

    it("cannot release when nothing is set apart", async () => {
      pg.virtualBalanceAction.mockResolvedValue(ok(0));
      renderWith(<PiggyAccountCard onEdit={vi.fn()} onCalibrate={vi.fn()} />);

      const card = await screen.findByRole("region", { name: "Alcancía" });
      expect(within(card).getByRole("button", { name: "Liberar" })).toBeDisabled();
    });

    it("warns, without blocking, when what is set apart is more than the money left in the accounts", async () => {
      pg.virtualBalanceAction.mockResolvedValue(ok(500000));
      renderWith(<PiggyAccountCard onEdit={vi.fn()} onCalibrate={vi.fn()} />);

      expect(await screen.findByText(/Lo reservado supera tu dinero líquido/)).toBeInTheDocument();
    });
  });
});
