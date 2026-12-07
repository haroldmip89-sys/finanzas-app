import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const weekly = vi.hoisted(() => ({ weeklySummaryAction: vi.fn() }));
vi.mock("../actions/weekly.actions", () => weekly);

import { WeeklyPage } from "./weekly-page";

function summary(overrides: Record<string, unknown> = {}) {
  return {
    weekStart: "2026-11-30",
    weekEnd: "2026-12-06",
    isCurrentWeek: true,
    days: 4,
    currentDaily: [1000, 0, 0, 2000],
    previousDaily: [500, 0, 0, 700],
    currentCents: 3000,
    previousCents: 1200,
    diffCents: 1800,
    pct: 150,
    incomeCents: 300000,
    netCents: 297000,
    categories: [
      { name: "Comida", cents: 2000, pct: 66.7, isOther: false },
      { name: "Ocio", cents: 1000, pct: 33.3, isOther: false },
    ],
    avoided: { count: 2, cents: 10990, postponedCount: 1, postponedCents: 5000 },
    ...overrides,
  };
}

const ok = <T,>(data: T) => ({ ok: true as const, data });

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <WeeklyPage />
    </QueryClientProvider>,
  );
}

describe("WeeklyPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Thursday 3 Dec 2026 in Lima.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-03T15:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("asks for the week in course and shows its range in text", async () => {
    weekly.weeklySummaryAction.mockResolvedValue(ok(summary()));
    renderPage();

    expect(await screen.findByText("30 nov – 6 dic 2026")).toBeInTheDocument();
    expect(weekly.weeklySummaryAction).toHaveBeenCalledWith("2026-11-30");
  });

  it("shows the spending, the comparison and the net result calmly", async () => {
    weekly.weeklySummaryAction.mockResolvedValue(ok(summary()));
    renderPage();

    expect(await screen.findByText(/Gastaste S\/\s18\.00 más que la semana anterior/)).toBeInTheDocument();
    expect(screen.getByText("(+150 %)")).toBeInTheDocument();
    const card = screen.getByRole("region", { name: "Gastado" });
    expect(within(card).getByText("Ingresos").nextElementSibling).toHaveTextContent(/S\/\s3,000\.00/);
    expect(within(card).getByText(/Resultado neto/).closest("div")).toHaveTextContent(/S\/\s2,970\.00/);
    expect(card.textContent).not.toMatch(/exced|alerta|cuidado/i);
  });

  it("explains the net result in a bubble opened from the info icon", async () => {
    weekly.weeklySummaryAction.mockResolvedValue(ok(summary()));
    const user = userEvent.setup();
    renderPage();
    await screen.findByText(/Gastaste/);

    expect(screen.queryByText(/No incluye ajustes de saldo ni transferencias/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Más información sobre el resultado neto" }));

    expect(await screen.findByText("No incluye ajustes de saldo ni transferencias.")).toBeInTheDocument();
  });

  it("gives the exact figure of each day in a table", async () => {
    weekly.weeklySummaryAction.mockResolvedValue(ok(summary()));
    renderPage();

    await screen.findByText(/Gastaste/);
    const table = screen.getByRole("table");

    expect(within(table).getAllByRole("row")).toHaveLength(5);
    expect(within(table).getByRole("row", { name: /jue/ })).toHaveTextContent(/S\/\s20\.00.*S\/\s7\.00/);
    expect(screen.getByRole("img", { name: /Gasto por día de la semana: lun/ })).toBeInTheDocument();
  });

  it("lists the categories with their share and the avoided purchases", async () => {
    weekly.weeklySummaryAction.mockResolvedValue(ok(summary()));
    renderPage();

    expect(await screen.findByText("Comida")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Comida: 67 % del gasto de la semana" })).toBeInTheDocument();
    expect(screen.getByText(/2 compras evitadas/)).toBeInTheDocument();
    expect(screen.getByText(/1 pospuesta/)).toBeInTheDocument();
    expect(screen.getByText("Es lo que habrías gastado, no dinero ahorrado.")).toBeInTheDocument();
  });

  it("shows a dash when there is nothing to compare with", async () => {
    weekly.weeklySummaryAction.mockResolvedValue(ok(summary({ previousCents: 0, diffCents: 3000, pct: null })));
    renderPage();

    expect(await screen.findByText("(—)")).toBeInTheDocument();
  });

  it("shows an empty state for a week without data", async () => {
    weekly.weeklySummaryAction.mockResolvedValue(
      ok(
        summary({
          currentCents: 0,
          previousCents: 0,
          diffCents: 0,
          pct: null,
          incomeCents: 0,
          netCents: 0,
          currentDaily: [0, 0, 0, 0],
          previousDaily: [0, 0, 0, 0],
          categories: [],
          avoided: { count: 0, cents: 0, postponedCount: 0, postponedCents: 0 },
        }),
      ),
    );
    renderPage();

    expect(await screen.findByText("Aún no registras gastos esta semana")).toBeInTheDocument();
  });

  it("shows a retryable error", async () => {
    weekly.weeklySummaryAction.mockResolvedValueOnce({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("Ocurrió un error inesperado.")).toBeInTheDocument();
    weekly.weeklySummaryAction.mockResolvedValue(ok(summary()));
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText(/Gastaste/)).toBeInTheDocument();
  });

  it("goes back to past weeks but never past the current one", async () => {
    weekly.weeklySummaryAction.mockResolvedValue(ok(summary()));
    const user = userEvent.setup();
    renderPage();
    await screen.findByText("30 nov – 6 dic 2026");

    expect(screen.getByRole("button", { name: "Semana siguiente" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Ir a esta semana" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Semana anterior" }));

    expect(await screen.findByText("23 – 29 nov 2026")).toBeInTheDocument();
    // The way back lives inside the "Gastado" card, so it never covers the dates of the week.
    const spent = screen.getByRole("region", { name: "Gastado" });
    expect(within(spent).getByRole("button", { name: "Ir a esta semana" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Semana anterior" }).parentElement).not.toHaveTextContent(
      "Ir a esta semana",
    );
    await waitFor(() => expect(weekly.weeklySummaryAction).toHaveBeenCalledWith("2026-11-23"));
    expect(screen.getByRole("button", { name: "Semana siguiente" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Ir a esta semana" }));

    expect(await screen.findByText("30 nov – 6 dic 2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Semana siguiente" })).toBeDisabled();
  });
});
