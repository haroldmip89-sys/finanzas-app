import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/shared/theme-toggle", () => ({ ThemeToggle: () => <button type="button">Tema</button> }));

import { LandingPage } from "./landing-page";

describe("LandingPage", () => {
  it("says what Yupi! does in the main heading, the first words in green", () => {
    render(<LandingPage />);
    const title = screen.getByRole("heading", { level: 1 });

    expect(title).toHaveTextContent("Sabe cuánto puedes gastar de verdad");
    expect(within(title).getByText("Sabe cuánto")).toHaveClass("text-success");
    // Only the first words are green; the rest keeps the normal text colour.
    expect(within(title).getByText("Sabe cuánto")).toHaveTextContent(/^Sabe cuánto$/);
  });

  it("keeps the two ways in: create account and sign in", () => {
    render(<LandingPage />);

    expect(screen.getByRole("link", { name: "Crear cuenta" })).toHaveAttribute("href", "/sign-up");
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/sign-in");
  });

  it("gives the violet create-account button the shine that crosses it", () => {
    render(<LandingPage />);

    expect(screen.getByRole("link", { name: "Crear cuenta" })).toHaveClass("fx-shine");
  });

  it("shows the 3D Yupi with a description for screen readers, pulsing", () => {
    render(<LandingPage />);
    const pig = screen.getByRole("img", { name: /Yupi, el cerdito de la app/ });

    expect(pig).toBeInTheDocument();
    expect(pig).toHaveClass("fx-pulse");
    // Its shadow passes through the brand colours (violet, pink, yellow, green, blue).
    expect(pig).toHaveClass("fx-glow");
  });

  describe("the example of the money available", () => {
    function section() {
      return screen.getByRole("region", { name: "Así se ve tu dinero disponible" });
    }

    it("is the same card as the app, with a budget, and says its figures are examples", () => {
      render(<LandingPage />);
      const card = within(section()).getByRole("region", { name: "Dinero disponible" });

      expect(card).toHaveClass("fx-card");
      expect(within(card).getByText(/S\/\s1,250\.00/)).toBeInTheDocument();
      expect(within(card).getByText(/Pendiente en presupuestos/)).toBeInTheDocument();
      expect(within(card).getByText(/S\/\s720\.00/)).toBeInTheDocument();
      expect(within(card).queryByText(/Sin asignar/)).not.toBeInTheDocument();
      expect(within(section()).getByText("Cifras de ejemplo, no son datos reales.")).toBeInTheDocument();
    });

    it("has the info icon of the estimate that opens a bubble on click, like the app", async () => {
      const user = userEvent.setup();
      render(<LandingPage />);

      await user.click(within(section()).getByRole("button", { name: "Más información sobre Estimado" }));

      expect(await screen.findByText(/Es una estimación/)).toBeInTheDocument();
    });

    it("explains how it is worked out, with the eye to hide the figures", async () => {
      const user = userEvent.setup();
      render(<LandingPage />);

      await user.click(within(section()).getByRole("button", { name: "¿Cómo se calculó?" }));

      expect(within(section()).getByText("Saldo en cuentas")).toBeInTheDocument();
      expect(within(section()).getByText("Deuda de tarjetas")).toBeInTheDocument();
      expect(within(section()).getByRole("button", { name: "Ocultar saldo" })).toBeInTheDocument();
    });
  });

  describe("the example of the balance and the movements", () => {
    function section() {
      return screen.getByRole("region", { name: "Tu balance y tus movimientos, día a día" });
    }

    it("shows the same balance card as the app", () => {
      render(<LandingPage />);
      const card = within(section()).getByRole("region", { name: "Resumen del período" });

      expect(card).toHaveClass("fx-card");
      expect(within(card).getByText("Balance del período")).toBeInTheDocument();
      expect(within(card).getByText("Ingresos")).toBeInTheDocument();
      expect(within(card).getByText("Gastos")).toBeInTheDocument();
    });

    it("lists the movements grouped by day, like the app, without menus", () => {
      render(<LandingPage />);

      const today = within(section()).getByRole("region", { name: "Hoy" });
      const yesterday = within(section()).getByRole("region", { name: "Ayer" });

      expect(within(today).getAllByRole("listitem")).toHaveLength(3);
      expect(within(yesterday).getAllByRole("listitem")).toHaveLength(2);
      expect(within(today).getByText("Sueldo")).toBeInTheDocument();
      expect(within(section()).queryByRole("button", { name: /Acciones de/ })).not.toBeInTheDocument();
      expect(within(section()).queryByRole("button", { name: /Ver detalle/ })).not.toBeInTheDocument();
    });

    it("says its figures are examples", () => {
      render(<LandingPage />);

      expect(within(section()).getByText("Cifras de ejemplo, no son datos reales.")).toBeInTheDocument();
    });
  });

  it("lists the four things the app does", () => {
    render(<LandingPage />);
    const features = screen.getByRole("region", { name: "Todo lo que necesitas, sin ruido" });

    expect(within(features).getAllByRole("listitem")).toHaveLength(4);
    expect(within(features).getByText("Sabe cuánto puedes gastar")).toBeInTheDocument();
    expect(within(features).getByText("Evita compras impulsivas")).toBeInTheDocument();
    expect(within(features).getByText("Controla tus presupuestos")).toBeInTheDocument();
    expect(within(features).getByText("Ahorra para lo que quieres")).toBeInTheDocument();
  });

  it("makes the sections rise into view as the page is scrolled", () => {
    render(<LandingPage />);

    expect(screen.getByRole("region", { name: "Así se ve tu dinero disponible" })).toHaveClass("fx-scroll-reveal");
    expect(screen.getByRole("region", { name: "Tu balance y tus movimientos, día a día" })).toHaveClass(
      "fx-scroll-reveal",
    );
    expect(screen.getByRole("region", { name: "Todo lo que necesitas, sin ruido" })).toHaveClass("fx-scroll-reveal");
  });

  it("has one main landmark, a footer and the theme switch", () => {
    render(<LandingPage />);

    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Yupi - Todos los derechos reservados");
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Copyright");
    expect(screen.getByRole("contentinfo").querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Tema" })).toBeInTheDocument();
  });

  it("links to the privacy policy and the terms in the footer", () => {
    render(<LandingPage />);
    const legal = screen.getByRole("navigation", { name: "Información legal" });

    expect(within(legal).getByRole("link", { name: "Política de privacidad" })).toHaveAttribute("href", "/privacy");
    expect(within(legal).getByRole("link", { name: "Condiciones del servicio" })).toHaveAttribute("href", "/terms");
  });

  it("tells the person that creating an account accepts the policy and the terms, with links, in the hero", () => {
    render(<LandingPage />);
    const hero = screen.getByRole("heading", { level: 1 }).closest("section")!;

    expect(within(hero).getByText(/Al crear una cuenta aceptas la/)).toBeInTheDocument();
    expect(within(hero).getByRole("link", { name: "política de privacidad" })).toHaveAttribute("href", "/privacy");
    expect(within(hero).getByRole("link", { name: "condiciones del servicio" })).toHaveAttribute("href", "/terms");
  });

  it("shows the account deleted notice only when asked to", () => {
    const { rerender } = render(<LandingPage />);
    expect(screen.queryByText(/Tu cuenta fue eliminada/)).not.toBeInTheDocument();

    rerender(<LandingPage accountDeleted />);
    expect(screen.getByRole("status")).toHaveTextContent("Tu cuenta fue eliminada");
  });
});
