import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("./install-app-card", () => ({ InstallAppCard: () => null }));
vi.mock("@/components/shared/theme-toggle", () => ({ ThemeToggle: () => <button type="button">Cambiar tema</button> }));
vi.mock("@clerk/nextjs", () => ({ useClerk: () => ({ signOut: vi.fn() }) }));
vi.mock("@/modules/account-deletion/actions/account-deletion.actions", () => ({ deleteAccountAction: vi.fn() }));

import { SettingsPage } from "./settings-page";

describe("SettingsPage", () => {
  it("puts the danger zone with Eliminar mi cuenta after all the options, and the glossary last, after the FAQ", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SettingsPage />
      </QueryClientProvider>,
    );

    const links = screen
      .getAllByRole("link")
      .map((l) => l.getAttribute("href"))
      .filter((href) => href?.startsWith("/"));
    expect(links.at(-1)).toBe("/glossary");
    expect(links.at(-2)).toBe("/faq");

    const zone = screen.getByRole("region", { name: "Zona de peligro" });
    const lastLink = screen.getAllByRole("link").at(-1)!;
    expect(Boolean(lastLink.compareDocumentPosition(zone) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(screen.getByRole("button", { name: "Eliminar mi cuenta" })).toBeInTheDocument();
  });

  it("shows the Contacto section with email, phone, LinkedIn and GitHub", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SettingsPage />
      </QueryClientProvider>,
    );

    const contact = screen.getByRole("region", { name: "Contacto" });
    const hrefOf = (name: RegExp) => within(contact).getByRole("link", { name }).getAttribute("href");

    expect(hrefOf(/Correo/)).toBe("mailto:haroldmip89@gmail.com");
    expect(hrefOf(/Teléfono/)).toBe("tel:+51949034651");
    expect(hrefOf(/LinkedIn/)).toBe("https://www.linkedin.com/in/harold-inga");
    expect(hrefOf(/GitHub/)).toBe("https://github.com/haroldmip89-sys");
    expect(within(contact).getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("ends with the Powered by Claude Code section", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SettingsPage />
      </QueryClientProvider>,
    );

    const zone = screen.getByRole("region", { name: "Zona de peligro" });
    const powered = screen.getByRole("region", { name: "Hecho con Claude Code" });
    expect(Boolean(zone.compareDocumentPosition(powered) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it("has the theme button in an Apariencia card, since the bars no longer have it", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SettingsPage />
      </QueryClientProvider>,
    );

    const card = screen.getByRole("region", { name: "Apariencia" });
    expect(within(card).getByRole("button", { name: "Cambiar tema" })).toBeInTheDocument();
  });

  it("lists the Alcancía before the frequently asked questions, and the history of closings is a tab of Movimientos", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SettingsPage />
      </QueryClientProvider>,
    );

    const hrefs = screen.getAllByRole("link").map((l) => l.getAttribute("href")).filter((h) => h?.startsWith("/"));
    expect(hrefs).toContain("/piggy");
    expect(hrefs).not.toContain("/closings");
    expect(hrefs.indexOf("/piggy")).toBeLessThan(hrefs.indexOf("/faq"));
    expect(hrefs.at(-1)).toBe("/glossary");
  });
});
