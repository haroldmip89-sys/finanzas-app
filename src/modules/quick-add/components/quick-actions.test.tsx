import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const settings = vi.hoisted(() => ({ getMindfulSettingsAction: vi.fn(), saveMindfulSettingsAction: vi.fn() }));
vi.mock("@/modules/mindful-purchase/actions/settings.actions", () => settings);

const open = vi.hoisted(() => vi.fn());
vi.mock("../hooks/use-quick-add", () => ({ useQuickAdd: () => ({ open, close: vi.fn() }) }));

import { QuickActions } from "./quick-actions";

function renderActions() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <QuickActions />
    </QueryClientProvider>,
  );
}

const ok = (data: unknown) => ({ ok: true, data });

describe("QuickActions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    settings.getMindfulSettingsAction.mockResolvedValue(ok({ enabled: true, thresholdCents: 10000, pauseMinutes: 1440 }));
  });

  it("has the six one-tap buttons, the same functions as the + menu", async () => {
    renderActions();

    const labels = ["Nuevo gasto", "Nuevo ingreso", "Transferir", "Calibrar saldos", "Evaluar compra", "Resumen diario"];
    for (const label of labels) {
      expect(await screen.findByRole("button", { name: label })).toBeInTheDocument();
    }
  });

  it("opens the matching dialog on each button", async () => {
    const user = userEvent.setup();
    renderActions();

    await user.click(await screen.findByRole("button", { name: "Evaluar compra" }));
    await user.click(screen.getByRole("button", { name: "Resumen diario" }));
    await user.click(screen.getByRole("button", { name: "Transferir" }));

    expect(open.mock.calls.map((c) => c[0])).toEqual(["evaluate", "daily-summary", "transfer"]);
  });

  it("gives each button the colour of its function, on the border and on the label", async () => {
    renderActions();

    const expectTone = async (name: string, token: string) => {
      const button = await screen.findByRole("button", { name });
      expect(button.className).toContain(`border-${token}`);
      expect(button.className).toContain(`text-${token}`);
    };
    await expectTone("Nuevo gasto", "destructive");
    await expectTone("Nuevo ingreso", "income");
    await expectTone("Transferir", "primary");
    await expectTone("Calibrar saldos", "info");
    await expectTone("Evaluar compra", "warning");
    await expectTone("Resumen diario", "debt");
  });

  it("leaves out Evaluar compra when the mindful purchase feature is off", async () => {
    settings.getMindfulSettingsAction.mockResolvedValue(ok({ enabled: false, thresholdCents: 10000, pauseMinutes: 1440 }));
    renderActions();

    expect(await screen.findByRole("button", { name: "Resumen diario" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Evaluar compra" })).not.toBeInTheDocument();
  });
});
