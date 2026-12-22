import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const g = vi.hoisted(() => ({
  listGoalsAction: vi.fn(),
  createGoalAction: vi.fn(),
  updateGoalAction: vi.fn(),
  archiveGoalAction: vi.fn(),
  unarchiveGoalAction: vi.fn(),
  deleteGoalAction: vi.fn(),
  listContributionsAction: vi.fn(),
  addContributionAction: vi.fn(),
  updateContributionAction: vi.fn(),
  deleteContributionAction: vi.fn(),
}));
const toastMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
const pg = vi.hoisted(() => ({
  getPiggySettingsAction: vi.fn(),
  piggyOverviewAction: vi.fn(),
}));
vi.mock("../actions/goals.actions", () => g);
vi.mock("@/modules/piggy/actions/piggy.actions", () => pg);
vi.mock("sonner", () => ({ toast: toastMock }));

import { GoalsPage } from "./goals-page";

const goal = (overrides: Record<string, unknown> = {}) => ({
  id: crypto.randomUUID(),
  name: "Vacaciones",
  targetCents: 150000,
  targetDate: "2027-06-06",
  note: null,
  status: "active",
  progressCents: 60000,
  percent: 40,
  remainingCents: 90000,
  monthNetCents: 0,
  contributionCount: 2,
  pace: { kind: "monthly", cents: 15000, months: 6 },
  ...overrides,
});

function overview(items: ReturnType<typeof goal>[]) {
  const open = items.filter((i) => i.status !== "archived");
  return {
    ok: true as const,
    data: {
      items,
      totals: {
        activeCount: items.filter((i) => i.status === "active").length,
        achievedCount: items.filter((i) => i.status === "achieved").length,
        progressCents: open.reduce((s, i) => s + i.progressCents, 0),
      },
    },
  };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <GoalsPage />
    </QueryClientProvider>,
  );
}

const PIGGY_OFF = { piggyEnabled: false, piggyKind: "account", piggyAccountId: null, closingEnabled: false, closingEnabledAt: null };
const PIGGY_ON = { ...PIGGY_OFF, piggyEnabled: true, piggyKind: "virtual" };

describe("GoalsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-06T15:00:00Z"));
    window.localStorage.clear();
    g.listContributionsAction.mockResolvedValue({ ok: true, data: [] });
    pg.getPiggySettingsAction.mockResolvedValue({ ok: true, data: PIGGY_OFF });
    pg.piggyOverviewAction.mockResolvedValue({ ok: true, data: { totalCents: 0, assignedCents: 0, freeCents: 0 } });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the goals with their progress, pace and the summary", async () => {
    g.listGoalsAction.mockResolvedValue(overview([goal(), goal({ name: "Fondo", status: "achieved", percent: 100, progressCents: 50000, targetCents: 50000, remainingCents: 0, pace: { kind: "done" } })]));
    renderPage();

    expect(await screen.findByText("Vacaciones")).toBeInTheDocument();
    expect(screen.getByText(/S\/\s600\.00 de S\/\s1,500\.00 · 40 %/)).toBeInTheDocument();
    expect(screen.getByText(/aporta unos S\/\s150\.00 al mes/)).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Vacaciones: 40 % de la meta" })).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByText("¡Meta lograda!")).toBeInTheDocument();
    expect(screen.getByText("Lograda")).toBeInTheDocument();
    const summary = screen.getByRole("region", { name: "Resumen de metas" });
    expect(within(summary).getByText("Metas activas").nextElementSibling).toHaveTextContent("1");
    expect(within(summary).getByText("Total aportado").nextElementSibling).toHaveTextContent("S/ 1,100.00");
  });

  it("gives the create button the shine that crosses it", async () => {
    g.listGoalsAction.mockResolvedValue(overview([goal()]));
    renderPage();

    expect(await screen.findByRole("button", { name: "Nueva meta" })).toHaveClass("fx-shine");
  });

  it("says that goals do not move money", async () => {
    g.listGoalsAction.mockResolvedValue(overview([goal()]));
    renderPage();

    expect(await screen.findByText(/Las metas no mueven tu dinero/)).toBeInTheDocument();
  });

  it("shows an empty state that invites to create the first goal", async () => {
    g.listGoalsAction.mockResolvedValue(overview([]));
    renderPage();

    expect(await screen.findByText("Aún no tienes metas")).toBeInTheDocument();
  });

  it("shows a retryable error", async () => {
    g.listGoalsAction.mockResolvedValueOnce({ ok: false, error: { code: "INTERNAL", message: "Ocurrió un error inesperado." } });
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("Ocurrió un error inesperado.")).toBeInTheDocument();
    g.listGoalsAction.mockResolvedValue(overview([goal()]));
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("Vacaciones")).toBeInTheDocument();
  });

  it("hides archived goals until asked", async () => {
    g.listGoalsAction.mockResolvedValue(overview([goal(), goal({ name: "Vieja", status: "archived" })]));
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("Vacaciones");
    expect(screen.queryByText("Vieja")).not.toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: "Mostrar archivadas" }));

    expect(await screen.findByText("Vieja")).toBeInTheDocument();
    expect(screen.getByText("Archivada")).toBeInTheDocument();
  });

  it("masks every amount with the eye button", async () => {
    g.listGoalsAction.mockResolvedValue(overview([goal()]));
    const user = userEvent.setup();
    const { container } = renderPage();
    await screen.findByText("Vacaciones");

    await user.click(screen.getByRole("button", { name: "Ocultar saldo" }));

    expect(container.textContent).not.toMatch(/\d,?\d{3}\.\d{2}|600\.00|150\.00/);
    expect(container.textContent).toContain("S/ ****.**");
    expect(screen.getByRole("button", { name: "Mostrar saldo" })).toBeInTheDocument();
  });

  it("creates a goal from the form", async () => {
    g.listGoalsAction.mockResolvedValue(overview([]));
    g.createGoalAction.mockResolvedValue({ ok: true, data: {} });
    const user = userEvent.setup();
    renderPage();

    await user.click((await screen.findAllByRole("button", { name: "Nueva meta" }))[0]);
    await user.type(await screen.findByLabelText("Nombre"), "Viaje");
    await user.type(screen.getByLabelText("Monto objetivo (S/)"), "1500");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(g.createGoalAction).toHaveBeenCalledWith({ name: "Viaje", targetCents: 150000, targetDate: null, note: null }),
    );
    expect(toastMock.success).toHaveBeenCalledWith("Meta creada");
  });

  it("shows the field errors of the form without calling the server", async () => {
    g.listGoalsAction.mockResolvedValue(overview([]));
    const user = userEvent.setup();
    renderPage();

    await user.click((await screen.findAllByRole("button", { name: "Nueva meta" }))[0]);
    await user.click(await screen.findByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("Escribe un nombre")).toBeInTheDocument();
    expect(g.createGoalAction).not.toHaveBeenCalled();
  });

  it("adds a contribution and a withdrawal", async () => {
    const item = goal();
    g.listGoalsAction.mockResolvedValue(overview([item]));
    g.addContributionAction.mockResolvedValue({ ok: true, data: {} });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Aportar" }));
    await user.type(await screen.findByLabelText("Monto (S/)"), "150");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(g.addContributionAction).toHaveBeenCalledWith(item.id, { amountCents: 15000, fromPiggy: false, date: "2026-12-06", note: null }),
    );

    await user.click(await screen.findByRole("button", { name: "Aportar" }));
    await user.click(await screen.findByRole("tab", { name: "Retiro" }));
    await user.type(screen.getByLabelText("Monto (S/)"), "20");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(g.addContributionAction).toHaveBeenLastCalledWith(item.id, { amountCents: -2000, fromPiggy: false, date: "2026-12-06", note: null }),
    );
  });

  it("shows the server error when a withdrawal is too big", async () => {
    g.listGoalsAction.mockResolvedValue(overview([goal()]));
    g.addContributionAction.mockResolvedValue({
      ok: false,
      error: { code: "VALIDATION", message: "Revisa los datos ingresados.", fieldErrors: { amount: "El retiro supera lo que llevas en esta meta." } },
    });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Aportar" }));
    await user.click(await screen.findByRole("tab", { name: "Retiro" }));
    await user.type(screen.getByLabelText("Monto (S/)"), "9999");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("El retiro supera lo que llevas en esta meta.")).toBeInTheDocument();
  });

  it("opens the detail with the history of contributions", async () => {
    const item = goal({ note: "Playa" });
    g.listGoalsAction.mockResolvedValue(overview([item]));
    g.listContributionsAction.mockResolvedValue({
      ok: true,
      data: [
        { id: "c1", goalId: item.id, amountCents: 20000, date: "2026-12-05", note: "Bono" },
        { id: "c2", goalId: item.id, amountCents: -5000, date: "2026-12-01", note: null },
      ],
    });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Ver detalle de Vacaciones" }));

    expect(await screen.findByText("Bono")).toBeInTheDocument();
    expect(screen.getByText("+S/ 200.00")).toBeInTheDocument();
    expect(screen.getByText("−S/ 50.00")).toBeInTheDocument();
    expect(screen.getByText("Playa")).toBeInTheDocument();
    expect(screen.getByText("Te falta")).toBeInTheDocument();
  });

  it("archives a goal from its menu", async () => {
    const item = goal();
    g.listGoalsAction.mockResolvedValue(overview([item]));
    g.archiveGoalAction.mockResolvedValue({ ok: true, data: {} });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Acciones de Vacaciones" }));
    await user.click(await screen.findByRole("menuitem", { name: "Archivar" }));

    await waitFor(() => expect(g.archiveGoalAction).toHaveBeenCalledWith(item.id));
  });

  it("offers to delete only a goal without contributions, with confirmation", async () => {
    const withHistory = goal({ name: "Con historial" });
    const empty = goal({ name: "Vacía", contributionCount: 0, progressCents: 0, percent: 0 });
    g.listGoalsAction.mockResolvedValue(overview([withHistory, empty]));
    g.deleteGoalAction.mockResolvedValue({ ok: true, data: null });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Acciones de Con historial" }));
    expect(screen.queryByRole("menuitem", { name: "Eliminar" })).not.toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "Acciones de Vacía" }));
    await user.click(await screen.findByRole("menuitem", { name: "Eliminar" }));
    expect(g.deleteGoalAction).not.toHaveBeenCalled();
    await user.click(await screen.findByRole("button", { name: "Eliminar" }));

    await waitFor(() => expect(g.deleteGoalAction).toHaveBeenCalledWith(empty.id));
  });

  describe("contributing from the piggy bank", () => {
    it("offers the Alcancía as the source when it is on and has something free, and sends it", async () => {
      const item = goal();
      g.listGoalsAction.mockResolvedValue(overview([item]));
      g.addContributionAction.mockResolvedValue({ ok: true, data: {} });
      pg.getPiggySettingsAction.mockResolvedValue({ ok: true, data: PIGGY_ON });
      pg.piggyOverviewAction.mockResolvedValue({ ok: true, data: { totalCents: 50000, assignedCents: 10000, freeCents: 40000 } });
      const user = userEvent.setup();
      renderPage();

      await user.click(await screen.findByRole("button", { name: "Aportar" }));
      expect(await screen.findByRole("tab", { name: "Desde la Alcancía" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByText(/Libre en la Alcancía: S\/\s400\.00/)).toBeInTheDocument();
      await user.type(screen.getByLabelText("Monto (S/)"), "150");
      await user.click(screen.getByRole("button", { name: "Guardar" }));

      await waitFor(() =>
        expect(g.addContributionAction).toHaveBeenCalledWith(item.id, { amountCents: 15000, fromPiggy: true, date: "2026-12-06", note: null }),
      );
    });

    it("can contribute without taking it from the Alcancía, with no limit", async () => {
      const item = goal();
      g.listGoalsAction.mockResolvedValue(overview([item]));
      g.addContributionAction.mockResolvedValue({ ok: true, data: {} });
      pg.getPiggySettingsAction.mockResolvedValue({ ok: true, data: PIGGY_ON });
      pg.piggyOverviewAction.mockResolvedValue({ ok: true, data: { totalCents: 50000, assignedCents: 0, freeCents: 50000 } });
      const user = userEvent.setup();
      renderPage();

      await user.click(await screen.findByRole("button", { name: "Aportar" }));
      await user.click(await screen.findByRole("tab", { name: "Sin descontar de la Alcancía" }));
      await user.type(screen.getByLabelText("Monto (S/)"), "9000");
      await user.click(screen.getByRole("button", { name: "Guardar" }));

      await waitFor(() =>
        expect(g.addContributionAction).toHaveBeenCalledWith(item.id, { amountCents: 900000, fromPiggy: false, date: "2026-12-06", note: null }),
      );
    });

    it("does not let take from the Alcancía more than what is free", async () => {
      g.listGoalsAction.mockResolvedValue(overview([goal()]));
      pg.getPiggySettingsAction.mockResolvedValue({ ok: true, data: PIGGY_ON });
      pg.piggyOverviewAction.mockResolvedValue({ ok: true, data: { totalCents: 50000, assignedCents: 10000, freeCents: 40000 } });
      const user = userEvent.setup();
      renderPage();

      await user.click(await screen.findByRole("button", { name: "Aportar" }));
      await screen.findByRole("tab", { name: "Desde la Alcancía" });
      await user.type(screen.getByLabelText("Monto (S/)"), "400.01");
      await user.click(screen.getByRole("button", { name: "Guardar" }));

      expect(await screen.findByText("El importe supera lo que tienes libre en la Alcancía.")).toBeInTheDocument();
      expect(g.addContributionAction).not.toHaveBeenCalled();
    });

    it("does not offer the source when the Alcancía is off or nothing is free", async () => {
      g.listGoalsAction.mockResolvedValue(overview([goal()]));
      const user = userEvent.setup();
      renderPage();

      await user.click(await screen.findByRole("button", { name: "Aportar" }));
      await screen.findByLabelText("Monto (S/)");

      expect(screen.queryByRole("tab", { name: "Desde la Alcancía" })).not.toBeInTheDocument();
    });

    it("on a withdrawal offers to give it back to the Alcancía when the goal holds some", async () => {
      const item = goal({ fromPiggyCents: 30000 });
      g.listGoalsAction.mockResolvedValue(overview([item]));
      g.addContributionAction.mockResolvedValue({ ok: true, data: {} });
      pg.getPiggySettingsAction.mockResolvedValue({ ok: true, data: PIGGY_ON });
      pg.piggyOverviewAction.mockResolvedValue({ ok: true, data: { totalCents: 50000, assignedCents: 30000, freeCents: 20000 } });
      const user = userEvent.setup();
      renderPage();

      await user.click(await screen.findByRole("button", { name: "Aportar" }));
      await user.click(await screen.findByRole("tab", { name: "Retiro" }));
      expect(await screen.findByRole("tab", { name: "Devolver a la Alcancía" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByText(/Aportado desde la Alcancía: S\/\s300\.00/)).toBeInTheDocument();
      await user.type(screen.getByLabelText("Monto (S/)"), "100");
      await user.click(screen.getByRole("button", { name: "Guardar" }));

      await waitFor(() =>
        expect(g.addContributionAction).toHaveBeenLastCalledWith(item.id, { amountCents: -10000, fromPiggy: true, date: "2026-12-06", note: null }),
      );
    });

    it("shows how much of the goal comes from the Alcancía on the card", async () => {
      g.listGoalsAction.mockResolvedValue(overview([goal({ fromPiggyCents: 30000 })]));
      renderPage();

      expect(await screen.findByText(/De tu Alcancía: S\/\s300\.00/)).toBeInTheDocument();
    });
  });
});
