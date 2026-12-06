import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/shared/theme-toggle", () => ({ ThemeToggle: () => <button type="button">Tema</button> }));

import { LandingPage } from "./landing-page";

describe("LandingPage", () => {
  it("says what Yupi! does in the main heading", () => {
    render(<LandingPage />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sabe cuánto puedes gastar de verdad");
  });

  it("keeps the two ways in: create account and sign in", () => {
    render(<LandingPage />);

    expect(screen.getByRole("link", { name: "Crear cuenta" })).toHaveAttribute("href", "/sign-up");
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/sign-in");
  });

  it("shows the 3D Yupi with a description for screen readers", () => {
    render(<LandingPage />);

    expect(screen.getByRole("img", { name: /Yupi, el cerdito de la app/ })).toBeInTheDocument();
  });

  it("shows the available money card marked as an example, with example figures", () => {
    render(<LandingPage />);
    const preview = screen.getByRole("region", { name: "Así se ve tu dinero disponible" });

    expect(within(preview).getByText("Ejemplo")).toBeInTheDocument();
    expect(within(preview).getByText(/S\/\s1,250\.00/)).toBeInTheDocument();
    expect(within(preview).getByText(/S\/\s480\.00/)).toBeInTheDocument();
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

  it("has one main landmark, a footer and the theme switch", () => {
    render(<LandingPage />);

    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Yupi!");
    expect(screen.getByRole("button", { name: "Tema" })).toBeInTheDocument();
  });
});
