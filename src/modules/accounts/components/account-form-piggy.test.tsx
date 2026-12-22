import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const acc = vi.hoisted(() => ({ createAccountAction: vi.fn(), updateAccountAction: vi.fn(), listAccountsAction: vi.fn() }));
const pg = vi.hoisted(() => ({ getPiggySettingsAction: vi.fn() }));
vi.mock("../actions/accounts.actions", () => acc);
vi.mock("@/modules/piggy/actions/piggy.actions", () => pg);

import { AccountCard } from "./account-card";
import { AccountFormDialog } from "./account-form-dialog";

const account = (id: string) => ({
  id,
  userId: "u",
  name: "Ahorros",
  type: "bank",
  initialBalanceCents: 0,
  includeInAvailable: false,
  color: "green",
  archivedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
});
const ID = "11111111-1111-4111-8111-111111111112";
const ok = <T,>(data: T) => ({ ok: true as const, data });

function renderForm(a: ReturnType<typeof account>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AccountFormDialog open account={a as never} onClose={vi.fn()} />
    </QueryClientProvider>,
  );
}

describe("the account that is the piggy bank", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("has its 'include in available money' switch off and locked, and says why", async () => {
    pg.getPiggySettingsAction.mockResolvedValue(ok({ piggyEnabled: true, piggyAccountId: ID, closingEnabled: false, closingEnabledAt: null }));
    renderForm(account(ID));

    expect(await screen.findByText(/queda fuera del dinero disponible/)).toBeInTheDocument();
    const switchEl = screen.getByRole("switch", { name: /Incluir en dinero disponible/ });
    expect(switchEl).toHaveAttribute("data-disabled");
    expect(switchEl).toHaveAttribute("aria-checked", "false");
  });

  it("another account keeps its switch free", async () => {
    pg.getPiggySettingsAction.mockResolvedValue(ok({ piggyEnabled: true, piggyAccountId: "other", closingEnabled: false, closingEnabledAt: null }));
    renderForm({ ...account(ID), includeInAvailable: true });

    await waitFor(() => expect(pg.getPiggySettingsAction).toHaveBeenCalled());
    expect(screen.getByRole("switch", { name: /Incluir en dinero disponible/ })).not.toHaveAttribute("data-disabled");
    expect(screen.queryByText(/queda fuera del dinero disponible/)).not.toBeInTheDocument();
  });

  it("is marked with a badge in the list of accounts", () => {
    render(
      <ul>
        <AccountCard
          account={{ ...account(ID), balanceCents: 1000 } as never}
          isPiggy
          onEdit={vi.fn()}
          onCalibrate={vi.fn()}
          onPay={vi.fn()}
          onToggleArchived={vi.fn()}
          onDelete={vi.fn()}
        />
      </ul>,
    );

    expect(screen.getByText("Alcancía")).toBeInTheDocument();
  });
});
