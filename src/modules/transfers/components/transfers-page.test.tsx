import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const tr = vi.hoisted(() => ({
  listTransfersAction: vi.fn(),
  createTransferAction: vi.fn(),
  updateTransferAction: vi.fn(),
  deleteTransferAction: vi.fn(),
}));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn() }));
vi.mock("../actions/transfers.actions", () => tr);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { TransfersPage } from "./transfers-page";

const BCP = "3f1c2b4a-1b2c-4d5e-8f90-1234567890ab";
const YAPE = "44444444-4444-4444-8444-444444444444";

const item = (overrides: Record<string, unknown> = {}) => ({
  id: crypto.randomUUID(),
  fromAccountId: BCP,
  fromAccountName: "BCP Ahorros",
  toAccountId: YAPE,
  toAccountName: "Yape",
  amountCents: 15000,
  date: "2026-11-14",
  note: "Para el almuerzo",
  ...overrides,
});

function page(items: ReturnType<typeof item>[]) {
  return { ok: true as const, data: { items, total: items.length, page: 1, pageSize: 20 } };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TransfersPage />
    </QueryClientProvider>,
  );
}

describe("TransfersPage: detail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    acc.listAccountsAction.mockResolvedValue({
      ok: true,
      data: [
        { id: BCP, name: "BCP Ahorros", type: "bank", archivedAt: null, balanceCents: 0 },
        { id: YAPE, name: "Yape", type: "wallet", archivedAt: null, balanceCents: 0 },
      ],
    });
  });

  it("opens the detail of a transfer when its row is selected", async () => {
    tr.listTransfersAction.mockResolvedValue(page([item()]));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Ver detalle de la transferencia/ }));

    const dialog = await screen.findByRole("dialog", { name: "Detalle de la transferencia" });
    expect(within(dialog).getByText("Cuenta de origen")).toBeInTheDocument();
    expect(within(dialog).getByText("Para el almuerzo")).toBeInTheDocument();
  });

  it("edits from the detail: the form opens and the detail closes", async () => {
    tr.listTransfersAction.mockResolvedValue(page([item()]));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Ver detalle de la transferencia/ }));
    await user.click(await screen.findByRole("button", { name: "Editar" }));
    expect(await screen.findByRole("heading", { name: "Editar transferencia" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Detalle de la transferencia" })).not.toBeInTheDocument();
  });

  it("asks for confirmation before deleting from the detail", async () => {
    const one = item();
    tr.listTransfersAction.mockResolvedValue(page([one]));
    tr.deleteTransferAction.mockResolvedValue({ ok: true, data: null });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Ver detalle de la transferencia/ }));
    await user.click(await screen.findByRole("button", { name: "Eliminar" }));
    expect(await screen.findByRole("heading", { name: "Eliminar transferencia" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Eliminar" }));

    await waitFor(() => expect(tr.deleteTransferAction).toHaveBeenCalledWith(one.id));
  });

  it("keeps the row menu working", async () => {
    tr.listTransfersAction.mockResolvedValue(page([item()]));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Acciones de la transferencia/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Editar" }));

    expect(await screen.findByRole("heading", { name: "Editar transferencia" })).toBeInTheDocument();
  });
});
