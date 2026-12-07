import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const per = vi.hoisted(() => ({ getPeriodSettingsAction: vi.fn(), savePeriodSettingsAction: vi.fn() }));
const toastMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("../actions/period.actions", () => per);
vi.mock("sonner", () => ({ toast: toastMock }));

import { PeriodPage } from "./period-page";

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PeriodPage />
    </QueryClientProvider>,
  );
}

describe("PeriodPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    per.getPeriodSettingsAction.mockResolvedValue({ ok: true, data: { startDay: 1 } });
  });

  it("shows the saved day and an example of the period", async () => {
    per.getPeriodSettingsAction.mockResolvedValue({ ok: true, data: { startDay: 28 } });
    renderPage();

    expect(await screen.findByText("Tu período va del 28 de cada mes al 27 del siguiente.")).toBeInTheDocument();
    expect(screen.getByLabelText("Mi período empieza el día")).toHaveTextContent("28");
  });

  it("says it is the calendar month with day 1", async () => {
    renderPage();

    expect(await screen.findByText(/Tu período es el mes calendario/)).toBeInTheDocument();
  });

  it("warns that it only affects the balance card", async () => {
    renderPage();

    expect(await screen.findByText(/Solo afecta a la tarjeta Balance del período/)).toBeInTheDocument();
  });

  it("saves the day the person picks", async () => {
    per.savePeriodSettingsAction.mockResolvedValue({ ok: true, data: { startDay: 28 } });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByLabelText("Mi período empieza el día"));
    await user.click(await screen.findByRole("option", { name: "28" }));
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() => expect(per.savePeriodSettingsAction).toHaveBeenCalledWith({ startDay: 28 }));
    expect(toastMock.success).toHaveBeenCalledWith("Período guardado");
  });

  it("shows a retryable error when it does not load", async () => {
    per.getPeriodSettingsAction.mockResolvedValueOnce({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText(/No pudimos cargar tu período/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText(/Tu período es el mes calendario/)).toBeInTheDocument();
  });
});
