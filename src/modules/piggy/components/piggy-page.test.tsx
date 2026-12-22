import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pg = vi.hoisted(() => ({
  getPiggySettingsAction: vi.fn(),
  savePiggySettingsAction: vi.fn(),
  reservePiggyAction: vi.fn(),
  incomeAccountIdsAction: vi.fn(),
  piggyMovementsAction: vi.fn(),
  virtualBalanceAction: vi.fn(),
}));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn(), accountUsageAction: vi.fn() }));
const toastMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("../actions/piggy.actions", () => pg);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("sonner", () => ({ toast: toastMock }));

import { PiggyPage } from "./piggy-page";

const ok = <T,>(data: T) => ({ ok: true as const, data });
const aid = (n: number) => `11111111-1111-4111-8111-11111111111${n}`;
const accounts = [
  { id: aid(1), name: "BCP", type: "bank", color: "blue", archivedAt: null, balanceCents: 100000, includeInAvailable: true, initialBalanceCents: 0 },
  { id: aid(2), name: "Ahorros", type: "bank", color: "green", archivedAt: null, balanceCents: 25000, includeInAvailable: false, initialBalanceCents: 0 },
  { id: aid(3), name: "Visa", type: "card", color: "red", archivedAt: null, balanceCents: -5000, includeInAvailable: true, initialBalanceCents: 0 },
];
const off = { piggyEnabled: false, piggyKind: "account", piggyAccountId: null, closingEnabled: false, closingEnabledAt: null };
const on = { piggyEnabled: true, piggyKind: "account", piggyAccountId: aid(2), closingEnabled: true, closingEnabledAt: "2026-10-01" };

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PiggyPage />
    </QueryClientProvider>,
  );
}

describe("PiggyPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pg.getPiggySettingsAction.mockResolvedValue(ok(off));
    pg.savePiggySettingsAction.mockImplementation(async (input: unknown) => ok({ ...(input as object), closingEnabledAt: null }));
    pg.incomeAccountIdsAction.mockResolvedValue(ok([]));
    pg.piggyMovementsAction.mockResolvedValue(ok([]));
    pg.virtualBalanceAction.mockResolvedValue(ok(0));
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    acc.accountUsageAction.mockResolvedValue(ok([{ accountId: aid(1), uses: 4 }]));
  });

  it("shows the piggy bank drawing and the two switches, both off by default", async () => {
    const { container } = renderPage();

    expect(await screen.findByRole("switch", { name: "Usar Alcancía" })).not.toBeChecked();
    expect(screen.getByRole("switch", { name: "Guardar el historial de cierres" })).not.toBeChecked();
    expect(container.querySelector("svg.piggy-art")).toBeInTheDocument();
    expect(screen.queryByRole("radiogroup", { name: "Cuenta Alcancía" })).not.toBeInTheDocument();
  });

  it("when turned on, asks for the account: cards are not offered and the save button waits for a choice", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole("switch", { name: "Usar Alcancía" }));

    const group = await screen.findByRole("radiogroup", { name: "Cuenta Alcancía" });
    expect(within(group).getAllByRole("radio").map((r) => r.textContent)).toEqual(["BCP", "Ahorros"]);
    expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();

    await user.click(within(group).getByRole("radio", { name: "Ahorros" }));
    expect(screen.getByText(/Saldo de la Alcancía: S\/ 250\.00/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guardar" })).toBeEnabled();
  });

  it("saves the two switches and the account", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole("switch", { name: "Usar Alcancía" }));
    await user.click(await screen.findByRole("radio", { name: "Ahorros" }));
    await user.click(screen.getByRole("switch", { name: "Guardar el historial de cierres" }));

    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(pg.savePiggySettingsAction).toHaveBeenCalledWith({ piggyEnabled: true, piggyKind: "account", piggyAccountId: aid(2), closingEnabled: true }),
    );
    expect(toastMock.success).toHaveBeenCalledWith("Alcancía guardada");
  });

  it("can turn on only the history of closings, with no account", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole("switch", { name: "Guardar el historial de cierres" }));

    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(pg.savePiggySettingsAction).toHaveBeenCalledWith({ piggyEnabled: false, piggyKind: "account", piggyAccountId: null, closingEnabled: true }),
    );
  });

  it("changing the account of a piggy bank that already exists asks first and says nothing old changes", async () => {
    pg.getPiggySettingsAction.mockResolvedValue(ok(on));
    const user = userEvent.setup();
    renderPage();
    const group = await screen.findByRole("radiogroup", { name: "Cuenta Alcancía" });
    await waitFor(() => expect(within(group).getByRole("radio", { name: "Ahorros" })).toHaveAttribute("aria-checked", "true"));

    await user.click(within(group).getByRole("radio", { name: "BCP" }));
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText(/Las transferencias y cierres anteriores no cambian/)).toBeInTheDocument();
    expect(pg.savePiggySettingsAction).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Cambiar cuenta" }));
    await waitFor(() =>
      expect(pg.savePiggySettingsAction).toHaveBeenCalledWith({ piggyEnabled: true, piggyKind: "account", piggyAccountId: aid(1), closingEnabled: true }),
    );
  });

  it("turning it off sends no account, and saving does not ask", async () => {
    pg.getPiggySettingsAction.mockResolvedValue(ok(on));
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole("switch", { name: "Usar Alcancía" }));

    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(pg.savePiggySettingsAction).toHaveBeenCalledWith({ piggyEnabled: false, piggyKind: "account", piggyAccountId: null, closingEnabled: true }),
    );
  });

  it("explains it when there is no account that can hold the saving", async () => {
    acc.listAccountsAction.mockResolvedValue(ok([accounts[2]]));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("switch", { name: "Usar Alcancía" }));

    expect(await screen.findByText(/Aún no tienes una cuenta que sirva como Alcancía/)).toBeInTheDocument();
  });

  it("shows the error of the server and keeps what was typed", async () => {
    pg.savePiggySettingsAction.mockResolvedValue({ ok: false, error: { code: "VALIDATION", message: "Esa cuenta no sirve como Alcancía." } });
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole("switch", { name: "Usar Alcancía" }));
    await user.click(await screen.findByRole("radio", { name: "BCP" }));

    await user.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("Esa cuenta no sirve como Alcancía.")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Usar Alcancía" })).toBeChecked();
  });

  it("shows a retryable error when the settings do not load", async () => {
    pg.getPiggySettingsAction.mockResolvedValueOnce({ ok: false, error: { code: "INTERNAL", message: "Ocurrió un error inesperado." } });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("switch", { name: "Usar Alcancía" })).toBeInTheDocument();
  });

  it("warns when the chosen account already receives income, and not otherwise", async () => {
    pg.getPiggySettingsAction.mockResolvedValue(ok({ ...off, piggyEnabled: true, piggyAccountId: aid(1) }));
    pg.incomeAccountIdsAction.mockResolvedValue(ok([aid(1)]));
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText(/Esta cuenta recibe ingresos/)).toBeInTheDocument();

    // Another account that does not receive income: the warning goes away.
    await user.click(within(screen.getByRole("radiogroup", { name: "Cuenta Alcancía" })).getByRole("radio", { name: /Ahorros/ }));
    expect(screen.queryByText(/Esta cuenta recibe ingresos/)).not.toBeInTheDocument();
  });

  describe("the virtual piggy bank", () => {
    it("offers the two ways of keeping the saving, and the virtual one asks for no account", async () => {
      pg.getPiggySettingsAction.mockResolvedValue(ok({ ...off, piggyEnabled: true, piggyKind: "account", piggyAccountId: aid(2) }));
      const user = userEvent.setup();
      renderPage();

      const group = await screen.findByRole("radiogroup", { name: "Cómo apartas tu ahorro" });
      expect(within(group).getByRole("radio", { name: /Cuenta aparte/ })).toHaveAttribute("aria-checked", "true");
      expect(within(group).getByRole("radio", { name: /Reserva virtual/ })).toHaveAttribute("aria-checked", "false");

      await user.click(within(group).getByRole("radio", { name: /Reserva virtual/ }));

      expect(screen.queryByRole("radiogroup", { name: "Cuenta Alcancía" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Guardar" })).toBeEnabled();
    });

    it("saves the virtual mode without an account", async () => {
      pg.getPiggySettingsAction.mockResolvedValue(ok(on));
      const user = userEvent.setup();
      renderPage();

      await user.click(await screen.findByRole("radio", { name: /Reserva virtual/ }));
      await user.click(screen.getByRole("button", { name: "Guardar" }));

      await waitFor(() =>
        expect(pg.savePiggySettingsAction).toHaveBeenCalledWith({
          piggyEnabled: true,
          piggyKind: "virtual",
          piggyAccountId: null,
          closingEnabled: true,
        }),
      );
    });

    it("lists the latest movements when it is the virtual one", async () => {
      pg.getPiggySettingsAction.mockResolvedValue(ok({ ...off, piggyEnabled: true, piggyKind: "virtual" }));
      pg.piggyMovementsAction.mockResolvedValue(
        ok([
          { id: "1", kind: "reserve", amountCents: 40000, date: "2026-12-05", note: null, fromClosing: true },
          { id: "2", kind: "release", amountCents: 5000, date: "2026-12-06", note: null, fromClosing: false },
        ]),
      );
      renderPage();

      const list = await screen.findByRole("region", { name: "Movimientos de la Alcancía" });
      expect(await within(list).findByText("Reservado")).toBeInTheDocument();
      expect(within(list).getByText("Liberado")).toBeInTheDocument();
      expect(list).toHaveTextContent(/Cierre del período/);
      expect(list).toHaveTextContent(/\+S\/\s400\.00/);
    });

    it("does not list movements with a real account piggy bank", async () => {
      pg.getPiggySettingsAction.mockResolvedValue(ok(on));
      renderPage();

      await screen.findByRole("switch", { name: "Usar Alcancía" });
      expect(screen.queryByRole("region", { name: "Movimientos de la Alcancía" })).not.toBeInTheDocument();
    });
  });
});
