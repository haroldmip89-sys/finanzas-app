import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const gl = vi.hoisted(() => ({ listGlossaryAction: vi.fn() }));
vi.mock("../actions/glossary.actions", () => gl);

import { GlossaryPage } from "./glossary-page";

const items = [
  { id: "1", term: "Alcancía", definition: "Una cuenta que apartas para ahorrar.", pose: "rich" },
  { id: "2", term: "Período", definition: "El rango de fechas del balance.", pose: "thinking" },
];

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <GlossaryPage />
    </QueryClientProvider>,
  );
}

describe("GlossaryPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists the terms, each with the animated pig of its pose", async () => {
    gl.listGlossaryAction.mockResolvedValue({ ok: true, data: items });
    const { container } = renderPage();

    expect(await screen.findByRole("button", { name: /Alcancía/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Período/ })).toBeInTheDocument();
    const pigs = [...container.querySelectorAll("button svg[data-pose]")];
    expect(pigs.map((s) => s.getAttribute("data-pose"))).toEqual(["rich", "thinking"]);
    expect(pigs.every((s) => s.classList.contains("mascot-animated"))).toBe(true);
  });

  it("opens one definition at a time", async () => {
    gl.listGlossaryAction.mockResolvedValue({ ok: true, data: items });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Alcancía/ }));
    expect(await screen.findByText("Una cuenta que apartas para ahorrar.")).toBeVisible();

    await user.click(screen.getByRole("button", { name: /Período/ }));
    expect(await screen.findByText("El rango de fechas del balance.")).toBeVisible();
    expect(screen.getByRole("button", { name: /Alcancía/ })).toHaveAttribute("aria-expanded", "false");
  });

  it("explains it when there are no terms", async () => {
    gl.listGlossaryAction.mockResolvedValue({ ok: true, data: [] });
    renderPage();

    expect(await screen.findByText("Aún no hay términos")).toBeInTheDocument();
  });

  it("shows a retryable error when loading fails", async () => {
    gl.listGlossaryAction.mockResolvedValueOnce({
      ok: false,
      error: { code: "INTERNAL", message: "Ocurrió un error inesperado." },
    });
    gl.listGlossaryAction.mockResolvedValue({ ok: true, data: items });
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("Ocurrió un error inesperado.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("button", { name: /Alcancía/ })).toBeInTheDocument();
  });
});
