import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const cl = vi.hoisted(() => ({
  closingNoticesAction: vi.fn(),
  markClosingSeenAction: vi.fn(),
  dismissClosingAction: vi.fn(),
  dismissAllClosingsAction: vi.fn(),
  undoClosingAction: vi.fn(),
}));
const pg = vi.hoisted(() => ({ getPiggySettingsAction: vi.fn() }));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn() }));
vi.mock("../actions/closings.actions", () => cl);
vi.mock("@/modules/piggy/actions/piggy.actions", () => pg);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { NotificationsBell } from "./notifications-bell";

const ok = <T,>(data: T) => ({ ok: true as const, data });
const aid = (n: number) => `11111111-1111-4111-8111-11111111111${n}`;
const accounts = [
  { id: aid(1), name: "BCP", type: "bank", color: "blue", archivedAt: null, balanceCents: 100000 },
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

const settings = (closingEnabled = true) => ({ piggyEnabled: false, piggyAccountId: null, closingEnabled, closingEnabledAt: "2026-10-01" });
const OLD = closingItem({ id: "44444444-4444-4444-8444-444444444444", periodFrom: "2026-10-01", periodTo: "2026-10-31", seenAt: new Date(), balanceCents: -3000, reservedCents: 0, unreservedCents: 0, transferId: null });
const NEW = closingItem({ id: "55555555-5555-4555-8555-555555555555" });

function renderBell() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <NotificationsBell />
    </QueryClientProvider>,
  );
}

describe("NotificationsBell", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pg.getPiggySettingsAction.mockResolvedValue(ok(settings()));
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    cl.closingNoticesAction.mockResolvedValue(ok({ items: [NEW, OLD], unseenCount: 1 }));
    cl.markClosingSeenAction.mockResolvedValue(ok(null));
    cl.dismissClosingAction.mockResolvedValue(ok(null));
    cl.dismissAllClosingsAction.mockResolvedValue(ok(null));
  });

  it("is always there: while the history is off it invites to turn it on, and asks for no notices", async () => {
    pg.getPiggySettingsAction.mockResolvedValue(ok(settings(false)));
    renderBell();

    const bell = await screen.findByRole("button", { name: /Notificaciones/ });
    await userEvent.click(bell);

    expect(await screen.findByText(/Activa el historial de cierres/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a Alcancía" })).toHaveAttribute("href", "/piggy");
    expect(screen.queryByRole("link", { name: /Ver historial/ })).not.toBeInTheDocument();
    expect(cl.closingNoticesAction).not.toHaveBeenCalled();
  });

  it("has a discreet dot and says in text that there is something unseen", async () => {
    renderBell();

    const bell = await screen.findByRole("button", { name: "Notificaciones: Hay avisos sin ver" });
    expect(bell.querySelector("span.bg-primary")).toBeInTheDocument();
  });

  it("has no dot when everything was seen", async () => {
    cl.closingNoticesAction.mockResolvedValue(ok({ items: [OLD], unseenCount: 0 }));
    renderBell();

    const bell = await screen.findByRole("button", { name: "Notificaciones" });
    await waitFor(() => expect(cl.closingNoticesAction).toHaveBeenCalled());
    expect(bell.querySelector("span.bg-primary")).toBeNull();
  });

  it("lists the notices of the closings, newest first, with a link to the history", async () => {
    const user = userEvent.setup();
    renderBell();

    await user.click(await screen.findByRole("button", { name: /Notificaciones/ }));

    const panel = await screen.findByText(/Cierre del período al 30 nov 2026/);
    expect(panel).toBeInTheDocument();
    expect(screen.getByText(/Cierre del período al 31 oct 2026/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver historial" })).toHaveAttribute("href", "/closings");
    expect(screen.getByText(/solo lo saca de aquí: el cierre sigue en el historial/)).toBeInTheDocument();
  });

  it("opens the detail of a notice and marks it as seen", async () => {
    const user = userEvent.setup();
    renderBell();
    await user.click(await screen.findByRole("button", { name: /Notificaciones/ }));

    await user.click(await screen.findByText(/Cierre del período al 30 nov 2026/));

    expect(await screen.findByRole("heading", { name: "Detalle del cierre" })).toBeInTheDocument();
    await waitFor(() => expect(cl.markClosingSeenAction).toHaveBeenCalledWith(NEW.id));
    // The newest closing can be undone from its detail.
    expect(screen.getByRole("button", { name: "Deshacer cierre" })).toBeInTheDocument();
  });

  it("takes one notice off the bell, calling it 'quitar' and not deleting the closing", async () => {
    const user = userEvent.setup();
    renderBell();
    await user.click(await screen.findByRole("button", { name: /Notificaciones/ }));

    await user.click(await screen.findByRole("button", { name: /Quitar de la campana: Cierre del período al 30 nov 2026/ }));

    await waitFor(() => expect(cl.dismissClosingAction).toHaveBeenCalledWith(NEW.id));
    expect(cl.undoClosingAction).not.toHaveBeenCalled();
  });

  it("takes all the notices off the bell at once", async () => {
    const user = userEvent.setup();
    renderBell();
    await user.click(await screen.findByRole("button", { name: /Notificaciones/ }));

    await user.click(await screen.findByRole("button", { name: "Quitar todos" }));

    await waitFor(() => expect(cl.dismissAllClosingsAction).toHaveBeenCalled());
  });

  it("with no notices shows the sleeping pig and no 'Quitar todos'", async () => {
    cl.closingNoticesAction.mockResolvedValue(ok({ items: [], unseenCount: 0 }));
    const user = userEvent.setup();
    renderBell();
    await user.click(await screen.findByRole("button", { name: /Notificaciones/ }));

    expect(await screen.findByText("No tienes avisos nuevos.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Quitar todos" })).not.toBeInTheDocument();
    const panel = screen.getByText("No tienes avisos nuevos.").parentElement!;
    expect(within(panel).getByText("No tienes avisos nuevos.")).toBeInTheDocument();
  });
});
