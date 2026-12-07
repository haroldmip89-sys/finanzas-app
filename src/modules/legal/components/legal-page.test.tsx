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

  it("says honestly that the administrator could technically see the data, and that he commits not to look", () => {
    render(<LegalPage document={PRIVACY} other={other} />);

    expect(screen.getByRole("heading", { level: 2, name: "Quién puede ver tus datos" })).toBeInTheDocument();
    expect(screen.getByText(/el administrador podría acceder a ellos/)).toBeInTheDocument();
    expect(screen.getByText(/se compromete a no mirar tus datos/)).toBeInTheDocument();
    expect(screen.getByText(/El código de Yupi! es público/)).toBeInTheDocument();
  });

  it("no longer promises that only the person can see the data", () => {
    const { container } = render(<LegalPage document={PRIVACY} other={other} />);
    const terms = render(<LegalPage document={TERMS} other={other} />);

    expect(container.textContent).not.toMatch(/solo tuyas|solo tú los ves/);
    expect(terms.container.textContent).not.toMatch(/solo tú los ves/);
  });
});
