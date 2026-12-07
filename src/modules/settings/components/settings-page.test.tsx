import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("./install-app-card", () => ({ InstallAppCard: () => null }));
vi.mock("@clerk/nextjs", () => ({ useClerk: () => ({ signOut: vi.fn() }) }));
vi.mock("@/modules/account-deletion/actions/account-deletion.actions", () => ({ deleteAccountAction: vi.fn() }));

import { SettingsPage } from "./settings-page";

describe("SettingsPage", () => {
  it("puts the danger zone with Eliminar mi cuenta after all the options, and the FAQ last among them", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SettingsPage />
      </QueryClientProvider>,
    );

    const links = screen.getAllByRole("link").map((l) => l.getAttribute("href"));
    expect(links.at(-1)).toBe("/faq");

    const zone = screen.getByRole("region", { name: "Zona de peligro" });
    const lastLink = screen.getAllByRole("link").at(-1)!;
    expect(Boolean(lastLink.compareDocumentPosition(zone) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(screen.getByRole("button", { name: "Eliminar mi cuenta" })).toBeInTheDocument();
  });
});
