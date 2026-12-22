import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const tr = vi.hoisted(() => ({
  createTransferAction: vi.fn(),
  updateTransferAction: vi.fn(),
  listTransfersAction: vi.fn(),
}));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn(), accountUsageAction: vi.fn() }));
vi.mock("../actions/transfers.actions", () => tr);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { TransferFormDialog } from "./transfer-form-dialog";

const ok = <T,>(data: T) => ({ ok: true as const, data });
const aid = (n: number) => `11111111-1111-4111-8111-11111111111${n}`;

const accounts = [
  { id: aid(1), name: "BCP", type: "bank", color: "blue", archivedAt: null, balanceCents: 50000 },
  { id: aid(2), name: "Yape", type: "wallet", color: "pink", archivedAt: null, balanceCents: 1000 },
  { id: aid(3), name: "Efectivo", type: "cash", color: "green", archivedAt: null, balanceCents: 300 },
  { id: aid(4), name: "Visa", type: "card", color: "red", archivedAt: null, balanceCents: -20000 },
];

function renderDialog(props: { payCardId?: string } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TransferFormDialog open onClose={vi.fn()} {...props} />
    </QueryClientProvider>,
  );
}

const names = (group: HTMLElement) => within(group).getAllByRole("radio").map((r) => r.textContent);

describe("TransferFormDialog account pickers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    acc.listAccountsAction.mockResolvedValue(ok(accounts));
    acc.accountUsageAction.mockResolvedValue(ok([{ accountId: aid(2), uses: 7 }, { accountId: aid(1), uses: 2 }]));
    tr.createTransferAction.mockResolvedValue(ok({}));
  });

  it("shows origin and destination as buttons, the most used first", async () => {
    renderDialog();

    const from = await screen.findByRole("radiogroup", { name: "Cuenta de origen" });
    await waitFor(() => expect(names(from)).toEqual(["Yape", "BCP", "Efectivo", "Visa"]));
  });

  it("paints the chosen origin with the colour of its account", async () => {
    const user = userEvent.setup();
    renderDialog();
    const from = await screen.findByRole("radiogroup", { name: "Cuenta de origen" });

    await user.click(await within(from).findByRole("radio", { name: "BCP" }));

    expect(within(from).getByRole("radio", { name: "BCP" })).toHaveClass("bg-account-blue");
  });

  it("does not offer the origin as the destination", async () => {
    const user = userEvent.setup();
    renderDialog();
    const from = await screen.findByRole("radiogroup", { name: "Cuenta de origen" });
    await user.click(await within(from).findByRole("radio", { name: "BCP" }));

    const to = await screen.findByRole("radiogroup", { name: "Cuenta de destino" });

    expect(names(to)).not.toContain("BCP");
    expect(names(to)).toContain("Yape");
  });

  it("sends the accounts that were tapped", async () => {
    const user = userEvent.setup();
    renderDialog();
    const from = await screen.findByRole("radiogroup", { name: "Cuenta de origen" });
    await user.click(await within(from).findByRole("radio", { name: "BCP" }));
    const to = await screen.findByRole("radiogroup", { name: "Cuenta de destino" });
    await user.click(within(to).getByRole("radio", { name: "Yape" }));
    await user.type(screen.getByLabelText(/Importe|Monto/), "100");
    await user.click(screen.getByRole("button", { name: /Guardar|Transferir|Pagar/ }));

    await waitFor(() =>
      expect(tr.createTransferAction).toHaveBeenCalledWith(
        expect.objectContaining({ fromAccountId: aid(1), toAccountId: aid(2), amountCents: 10000 }),
      ),
    );
  });

  it("paying a card: the origin is a liquid account and the destination is the card, written out", async () => {
    renderDialog({ payCardId: aid(4) });

    const from = await screen.findByRole("radiogroup", { name: "Cuenta de origen" });
    await waitFor(() => expect(names(from)).toEqual(["Yape", "BCP", "Efectivo"]));
    expect(screen.queryByRole("radiogroup", { name: "Cuenta de destino" })).not.toBeInTheDocument();
    expect(await screen.findByText("Visa")).toBeInTheDocument();
  });
});
