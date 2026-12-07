import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LEGAL_UPDATED, PRIVACY, TERMS } from "../constants/legal";
import { LegalPage } from "./legal-page";

const other = { href: "/terms", label: "Condiciones del servicio" };

describe("LegalPage", () => {
  it("shows the title, the update date, every section and a way back", () => {
    render(<LegalPage document={PRIVACY} other={other} />);

    expect(screen.getByRole("heading", { level: 1, name: "Política de privacidad" })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(LEGAL_UPDATED))).toBeInTheDocument();
    for (const section of PRIVACY.sections) {
      expect(screen.getByRole("heading", { level: 2, name: section.title })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/");
  });

  it("links to the other legal page", () => {
    render(<LegalPage document={PRIVACY} other={other} />);

    expect(screen.getByRole("link", { name: "Condiciones del servicio" })).toHaveAttribute("href", "/terms");
  });

  it("shows the contact email as a mailto link when there is one", () => {
    render(<LegalPage document={PRIVACY} contactEmail="hola@example.com" other={other} />);

    expect(screen.getByRole("link", { name: "hola@example.com" })).toHaveAttribute("href", "mailto:hola@example.com");
  });

  it("shows no email at all when there is none", () => {
    render(<LegalPage document={PRIVACY} other={other} />);

    expect(screen.queryByRole("link", { name: /@/ })).not.toBeInTheDocument();
    expect(screen.getByText("Escríbenos por el contacto del sitio.")).toBeInTheDocument();
  });

  it("is the terms page with its own sections", () => {
    render(<LegalPage document={TERMS} other={{ href: "/privacy", label: "Política de privacidad" }} />);

    expect(screen.getByRole("heading", { level: 1, name: "Condiciones del servicio" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Lo que Yupi! no es" })).toBeInTheDocument();
  });

  it("tells the truth about what Google gives the app: only name, email and photo", () => {
    render(<LegalPage document={PRIVACY} other={other} />);

    expect(screen.getByText(/solo tu nombre, tu correo y tu foto de perfil/)).toBeInTheDocument();
  });
});
