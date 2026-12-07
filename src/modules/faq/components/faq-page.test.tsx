import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const faq = vi.hoisted(() => ({ listFaqAction: vi.fn() }));
vi.mock("../actions/faq.actions", () => faq);

import { FaqPage } from "./faq-page";

const items = [
  { id: "1", question: "¿Por dónde empiezo?", answer: "Crea tus cuentas.", pose: "cool" },
  { id: "2", question: "¿Qué es el dinero disponible?", answer: "Tu dinero líquido menos deudas.", pose: "rich" },
];

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <FaqPage />
    </QueryClientProvider>,
  );
}

describe("FaqPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists the questions, each with the pig of its pose", async () => {
    faq.listFaqAction.mockResolvedValue({ ok: true, data: items });
    const { container } = renderPage();

    expect(await screen.findByRole("button", { name: /¿Por dónde empiezo\?/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /¿Qué es el dinero disponible\?/ })).toBeInTheDocument();
    const poses = [...container.querySelectorAll("button svg[data-pose]")].map((s) => s.getAttribute("data-pose"));
    expect(poses).toEqual(["cool", "rich"]);
    expect([...container.querySelectorAll("button svg[data-pose]")].every((s) => s.classList.contains("mascot-animated"))).toBe(true);
  });

  it("opens one answer at a time", async () => {
    faq.listFaqAction.mockResolvedValue({ ok: true, data: items });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /¿Por dónde empiezo\?/ }));
    expect(await screen.findByText("Crea tus cuentas.")).toBeVisible();

    await user.click(screen.getByRole("button", { name: /¿Qué es el dinero disponible\?/ }));
    expect(await screen.findByText("Tu dinero líquido menos deudas.")).toBeVisible();
    expect(screen.getByRole("button", { name: /¿Por dónde empiezo\?/ })).toHaveAttribute("aria-expanded", "false");
  });

  it("explains it when there are no questions", async () => {
    faq.listFaqAction.mockResolvedValue({ ok: true, data: [] });
    renderPage();

    expect(await screen.findByText("Aún no hay preguntas")).toBeInTheDocument();
  });

  it("shows a retryable error when loading fails", async () => {
    faq.listFaqAction.mockResolvedValueOnce({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    faq.listFaqAction.mockResolvedValue({ ok: true, data: items });
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("Ocurrió un error inesperado.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("button", { name: /¿Por dónde empiezo\?/ })).toBeInTheDocument();
  });
});
