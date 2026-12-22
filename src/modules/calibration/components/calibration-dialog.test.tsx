import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const cal = vi.hoisted(() => ({ calibrateAccountAction: vi.fn() }));
const acc = vi.hoisted(() => ({ listAccountsAction: vi.fn(), accountUsageAction: vi.fn() }));
const tx = vi.hoisted(() => ({ listTransactionsAction: vi.fn() }));
vi.mock("../actions/calibration.actions", () => cal);
vi.mock("@/modules/accounts/actions/accounts.actions", () => acc);
vi.mock("@/modules/transactions/actions/transactions.actions", () => tx);
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { CalibrationDialog } from "./calibration-dialog";

const BANK = "3f1c2b4a-1b2c-4d5e-8f90-1234567890ab";
const CARD = "55555555-5555-4555-8555-555555555555";

const accounts = [
  { id: BANK, name: "BBVA", type: "bank", archivedAt: null, initialBalanceCents: 0, balanceCents: 82000 },
  { id: CARD, name: "Visa", type: "card", archivedAt: null, initialBalanceCents: 0, balanceCents: -35000 },
];

function renderDialog(accountId?: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <CalibrationDialog open accountId={accountId} onClose={vi.fn()} />
    </QueryClientProvider>,
  );
}

describe("CalibrationDialog negative balances", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    acc.listAccountsAction.mockResolvedValue({ ok: true, data: accounts });
    acc.accountUsageAction.mockResolvedValue({ ok: true, data: [{ accountId: CARD, uses: 5 }] });
    tx.listTransactionsAction.mockResolvedValue({ ok: true, data: { items: [], totals: {} } });
    cal.calibrateAccountAction.mockResolvedValue({
      ok: true,
      data: { accountName: "BBVA", newBalanceCents: -15000, adjustmentCents: 0 },
    });
  });

  it("keeps the numeric keyboard and explains the sign with a checkbox instead of a minus key", async () => {
    renderDialog(BANK);

    const real = await screen.findByLabelText(/Saldo real/);
    expect(real).toHaveAttribute("inputmode", "decimal");
    expect(screen.getByRole("checkbox", { name: "Saldo negativo" })).not.toBeChecked();
    expect(screen.queryByText(/Usa -/)).not.toBeInTheDocument();
  });

  it("sends the balance as negative when the box is checked", async () => {
    const user = userEvent.setup();
    renderDialog(BANK);

    await user.type(await screen.findByLabelText(/Saldo real/), "150");
    await user.click(screen.getByRole("checkbox", { name: "Saldo negativo" }));
    await user.click(screen.getByRole("button", { name: "Calibrar" }));

    await waitFor(() =>
      expect(cal.calibrateAccountAction).toHaveBeenCalledWith(
        expect.objectContaining({ accountId: BANK, realBalanceCents: -15000 }),
      ),
    );
  });

  it("does not let a minus sign be typed in the amount", async () => {
    const user = userEvent.setup();
    renderDialog(BANK);

    const real = await screen.findByLabelText(/Saldo real/);
    await user.type(real, "-40");

    expect(real).toHaveValue("40");
  });

  it("for a card asks 'Tengo saldo a favor' and sends debt as negative and credit as positive", async () => {
    const user = userEvent.setup();
    renderDialog(CARD);

    await user.type(await screen.findByLabelText(/Deuda real/), "200");
    await user.click(screen.getByRole("button", { name: "Calibrar" }));
    await waitFor(() =>
      expect(cal.calibrateAccountAction).toHaveBeenLastCalledWith(expect.objectContaining({ realBalanceCents: -20000 })),
    );

    await user.click(screen.getByRole("checkbox", { name: "Tengo saldo a favor" }));
    await user.click(screen.getByRole("button", { name: "Calibrar" }));
    await waitFor(() =>
      expect(cal.calibrateAccountAction).toHaveBeenLastCalledWith(expect.objectContaining({ realBalanceCents: 20000 })),
    );
  });

  it("without a fixed account, offers the accounts as buttons (the most used first) in their colours", async () => {
    const user = userEvent.setup();
    renderDialog();

    const group = await screen.findByRole("radiogroup", { name: "Cuenta" });
    await waitFor(() => expect(within(group).getAllByRole("radio").map((r) => r.textContent)).toEqual(["Visa", "BBVA"]));
    await user.click(within(group).getByRole("radio", { name: "BBVA" }));
    expect(within(group).getByRole("radio", { name: "BBVA" })).toHaveClass("bg-account-violet");
  });

  it("with a fixed account, shows its name and no picker", async () => {
    renderDialog(BANK);

    expect(await screen.findByText("BBVA")).toBeInTheDocument();
    expect(screen.queryByRole("radiogroup", { name: "Cuenta" })).not.toBeInTheDocument();
  });
});
