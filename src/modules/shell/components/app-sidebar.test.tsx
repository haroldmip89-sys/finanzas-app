import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@clerk/nextjs", () => ({
  useUser: () => ({ user: { firstName: "Harold" } }),
  UserButton: () => <button type="button">Cuenta</button>,
}));
vi.mock("@/modules/closings/components/notifications-bell", () => ({ NotificationsBell: () => <button type="button">Campana</button> }));
vi.mock("@/modules/quick-add/components/quick-add-new-button", () => ({
  QuickAddNewButton: () => <button type="button">Nuevo</button>,
}));

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));

import { AppSidebar } from "./app-sidebar";

describe("AppSidebar", () => {
  it("shows the Yupi! lettering with the greeting under it, like the mobile top bar", () => {
    const { container } = render(<AppSidebar />);
    const lettering = screen.getByRole("link", { name: "Yupi! · Inicio" });
    const greeting = screen.getByRole("link", { name: /Hola, Harold/ });

    expect(lettering).toHaveAttribute("href", "/dashboard");
    expect(lettering.querySelector("img")).toHaveAttribute("src", "/brand/yupi-letras.svg");
    expect(Boolean(lettering.compareDocumentPosition(greeting) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(container.querySelector('img[src="/yupi-logo.png"]')).not.toBeInTheDocument();
  });

  it("has the bell next to the account button, and no theme button (it is in Ajustes now)", () => {
    render(<AppSidebar />);

    expect(screen.getByRole("button", { name: "Campana" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cuenta" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /tema/i })).not.toBeInTheDocument();
  });
});
