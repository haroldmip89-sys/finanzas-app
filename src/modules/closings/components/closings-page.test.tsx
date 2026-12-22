import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const cl = vi.hoisted(() => ({ listClosingsAction: vi.fn(), undoClosingAction: vi.fn() }));
const pg = vi.hoisted(() => ({ getPiggySettingsAction: vi.fn() }));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn() }));
vi.mock("../actions/closings.actions", () => cl);
vi.mock("@/modules/piggy/actions/piggy.actions", () => pg);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { ClosingsPage } from "./closings-page";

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

const settings = (closingEnabled = true) => ({ piggyEnabled: true, piggyAccountId: aid(2), closingEnabled, closingEnabledAt: "2026-10-01" });
const NOV = closingItem({ id: "55555555-5555-4555-8555-555555555555" });
const OCT = closingItem({ id: "44444444-4444-4444-8444-444444444444", periodFrom: "2026-10-01", periodTo: "2026-10-31", balanceCents: -8000, reservedCents: 0, unreservedCents: 0, transferId: null, sourceAccountId: null, piggyAccountId: null });
const SEP = closingItem({ id: "66666666-6666-4666-8666-666666666666", periodFrom: "2026-09-01", periodTo: "2026-09-30", revertedAt: new Date("2026-10-05T10:00:00Z"), transferId: null });

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ClosingsPage />
    </QueryClientProvider>,
  );
}

describe("ClosingsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pg.getPiggySettingsAction.mockResolvedValue(ok(settings()));
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    cl.listClosingsAction.mockResolvedValue(ok([NOV, OCT, SEP]));
    cl.undoClosingAction.mockResolvedValue(ok(closingItem({ revertedAt: new Date() })));
  });

  it("shows every closing in a table, the newest period first, with the undone one marked", async () => {
    renderPage();

    const table = await screen.findByRole("table");
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent("1 nov 2026 a 30 nov 2026");
    expect(rows[0]).toHaveTextContent("S/ 600.00");
    expect(rows[1]).toHaveTextContent("−S/ 80.00");
    expect(rows[2]).toHaveTextContent("(Deshecho)");
  });

  it("sums the balance generated, the reserved, the left and the deficits, leaving out the undone closing", async () => {
    renderPage();

    const totals = await screen.findByRole("region", { name: "Resumen" });
    expect(within(totals).getByText("Balance positivo generado").nextElementSibling).toHaveTextContent("S/ 600.00");
    expect(within(totals).getByText("Reservado").nextElementSibling).toHaveTextContent("S/ 400.00");
    expect(within(totals).getByText("Sin reservar").nextElementSibling).toHaveTextContent("S/ 200.00");
    expect(within(totals).getByText("Períodos con déficit").nextElementSibling).toHaveTextContent("1");
  });

  it("opens the detail of a closing with the accounts that were used", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /1 nov 2026 a 30 nov 2026/ }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Detalle del cierre" })).toBeInTheDocument();
    await waitFor(() => expect(dialog).toHaveTextContent("BCP"));
    expect(dialog).toHaveTextContent("Ahorros");
    expect(dialog).toHaveTextContent("Disponible sin reservar");
  });

  it("only the last closing can be undone, and it asks first", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /1 oct 2026 a 31 oct 2026/ }));
    await screen.findByRole("heading", { name: "Detalle del cierre" });
    expect(screen.queryByRole("button", { name: "Deshacer cierre" })).not.toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(await screen.findByRole("button", { name: /1 nov 2026 a 30 nov 2026/ }));
    await user.click(await screen.findByRole("button", { name: "Deshacer cierre" }));
    expect(await screen.findByText(/Se borra la transferencia a la Alcancía/)).toBeInTheDocument();
    expect(cl.undoClosingAction).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(cl.undoClosingAction).toHaveBeenCalledWith(NOV.id));
  });

  it("explains it when there is no history yet", async () => {
    cl.listClosingsAction.mockResolvedValue(ok([]));
    renderPage();

    expect(await screen.findByText("Aún no hay cierres")).toBeInTheDocument();
  });

  it("says the history is off, and how to turn it on, when there is nothing and it is off", async () => {
    cl.listClosingsAction.mockResolvedValue(ok([]));
    pg.getPiggySettingsAction.mockResolvedValue(ok(settings(false)));
    renderPage();

    expect(await screen.findByText("El historial está apagado")).toBeInTheDocument();
  });

  it("shows a retryable error when it does not load", async () => {
    cl.listClosingsAction.mockResolvedValueOnce({ ok: false, error: { code: "INTERNAL", message: "Ocurrió un error inesperado." } });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("table")).toBeInTheDocument();
  });
});
