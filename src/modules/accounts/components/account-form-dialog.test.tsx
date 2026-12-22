import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const acc = vi.hoisted(() => ({
  createAccountAction: vi.fn(),
  updateAccountAction: vi.fn(),
  listAccountsAction: vi.fn(),
}));
vi.mock("../actions/accounts.actions", () => acc);

import { AccountFormDialog } from "./account-form-dialog";

function renderDialog(account?: Parameters<typeof AccountFormDialog>[0]["account"]) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AccountFormDialog open account={account} onClose={vi.fn()} />
    </QueryClientProvider>,
  );
}

const existing = (type: string, initialBalanceCents: number) => ({
  id: "11111111-1111-4111-8111-111111111111",
  userId: "u",
  name: "Cuenta",
  type,
  initialBalanceCents,
  includeInAvailable: true,
  archivedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
});

async function pickType(user: ReturnType<typeof userEvent.setup>, label: string) {
  await user.click(screen.getByRole("combobox", { name: "Tipo" }));
  await user.click(await screen.findByRole("option", { name: label }));
}

describe("AccountFormDialog negative balances", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    acc.createAccountAction.mockResolvedValue({ ok: true, data: {} });
    acc.updateAccountAction.mockResolvedValue({ ok: true, data: {} });
  });

  it("keeps the numeric keyboard and has no minus key: the sign is a checkbox", async () => {
    renderDialog();

    const amount = screen.getByRole("textbox", { name: /Saldo inicial/ });
    expect(amount).toHaveAttribute("inputmode", "decimal");
    expect(screen.getByRole("checkbox", { name: "Saldo negativo" })).not.toBeChecked();
  });

  it("does not let a minus sign be typed in the amount", async () => {
    const user = userEvent.setup();
    renderDialog();

    const amount = screen.getByRole("textbox", { name: /Saldo inicial/ });
    await user.type(amount, "-12.5");

    expect(amount).toHaveValue("12.5");
  });

  it("saves a negative balance when the box is checked", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.type(screen.getByLabelText("Nombre"), "Banco");
    await user.type(screen.getByRole("textbox", { name: /Saldo inicial/ }), "150");
    await user.click(screen.getByRole("checkbox", { name: "Saldo negativo" }));
    await user.click(screen.getByRole("button", { name: /Guardar|Crear/ }));

    await waitFor(() =>
      expect(acc.createAccountAction).toHaveBeenCalledWith(expect.objectContaining({ initialBalanceCents: -15000 })),
    );
  });

  it("calls the credit card type 'Tarjeta de crédito' and asks 'Tengo saldo a favor'", async () => {
    const user = userEvent.setup();
    renderDialog();

    await pickType(user, "Tarjeta de crédito");

    expect(screen.getByRole("checkbox", { name: "Tengo saldo a favor" })).toBeInTheDocument();
    expect(screen.queryByText(/Usa -/)).not.toBeInTheDocument();
  });

  it("stores a card's debt as negative and a balance in favor as positive", async () => {
    const user = userEvent.setup();
    renderDialog();
    await user.type(screen.getByLabelText("Nombre"), "Visa");
    await pickType(user, "Tarjeta de crédito");
    await user.type(screen.getByRole("textbox", { name: /Deuda actual/ }), "350.50");
    await user.click(screen.getByRole("button", { name: /Guardar|Crear/ }));
    await waitFor(() =>
      expect(acc.createAccountAction).toHaveBeenLastCalledWith(expect.objectContaining({ initialBalanceCents: -35050 })),
    );

    await user.click(screen.getByRole("checkbox", { name: "Tengo saldo a favor" }));
    await user.click(screen.getByRole("button", { name: /Guardar|Crear/ }));

    await waitFor(() =>
      expect(acc.createAccountAction).toHaveBeenLastCalledWith(expect.objectContaining({ initialBalanceCents: 35050 })),
    );
  });

  it("opens an account with a negative balance with the box checked and the amount without sign", () => {
    renderDialog(existing("bank", -2000) as never);

    expect(screen.getByRole("textbox", { name: /Saldo inicial/ })).toHaveValue("20.00");
    expect(screen.getByRole("checkbox", { name: "Saldo negativo" })).toBeChecked();
  });

  it("opens a card with debt unchecked and one with a balance in favor checked", () => {
    const { unmount } = renderDialog(existing("card", -35050) as never);
    expect(screen.getByRole("textbox", { name: /Deuda actual/ })).toHaveValue("350.50");
    expect(screen.getByRole("checkbox", { name: "Tengo saldo a favor" })).not.toBeChecked();
    unmount();

    renderDialog(existing("card", 5000) as never);
    expect(screen.getByRole("checkbox", { name: "Tengo saldo a favor" })).toBeChecked();
  });

  describe("colour and name hint", () => {
    it("shows the hint in the name field", () => {
      renderDialog();

      expect(screen.getByLabelText("Nombre")).toHaveAttribute("placeholder", "Nombre de tu banco o billetera: ejemplo BCP");
    });

    it("starts with violet chosen and saves the colour that is picked", async () => {
      const user = userEvent.setup();
      renderDialog();
      expect(screen.getByRole("radio", { name: "Violeta" })).toHaveAttribute("aria-checked", "true");

      await user.type(screen.getByLabelText("Nombre"), "BCP");
      await user.click(screen.getByRole("radio", { name: "Azul" }));
      await user.click(screen.getByRole("button", { name: /Guardar|Crear/ }));

      await waitFor(() => expect(acc.createAccountAction).toHaveBeenCalledWith(expect.objectContaining({ color: "blue" })));
    });

    it("saves violet when the colour is left as it was", async () => {
      const user = userEvent.setup();
      renderDialog();

      await user.type(screen.getByLabelText("Nombre"), "BCP");
      await user.click(screen.getByRole("button", { name: /Guardar|Crear/ }));

      await waitFor(() => expect(acc.createAccountAction).toHaveBeenCalledWith(expect.objectContaining({ color: "violet" })));
    });

    it("opens an account with its colour chosen", () => {
      renderDialog({ ...existing("bank", 0), color: "teal" } as never);

      expect(screen.getByRole("radio", { name: "Turquesa" })).toHaveAttribute("aria-checked", "true");
    });
  });
});
