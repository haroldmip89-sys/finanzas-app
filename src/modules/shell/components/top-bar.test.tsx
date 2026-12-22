import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@clerk/nextjs", () => ({
  useUser: () => ({ user: { firstName: "Harold" } }),
  UserButton: () => <button type="button">Cuenta</button>,
}));
vi.mock("@/modules/closings/components/notifications-bell", () => ({ NotificationsBell: () => <button type="button">Campana</button> }));

import { TopBar } from "./top-bar";

describe("TopBar", () => {
  it("has the greeting on the left, the Yupi! lettering in the middle and the bell and the account on the right", () => {
    render(<TopBar />);
    const greeting = screen.getByRole("link", { name: /Hola, Harold/ });
    const lettering = screen.getByRole("link", { name: "Yupi! · Inicio" });
    const bell = screen.getByRole("button", { name: "Campana" });

    const follows = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(greeting, lettering)).toBe(true);
    expect(follows(lettering, bell)).toBe(true);
    // The theme button moved to Ajustes: its place is the bell's.
    expect(screen.queryByRole("button", { name: /tema/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cuenta" })).toBeInTheDocument();
  });

  it("shows the lettering as a picture, with no icon of the pig and no text logo", () => {
    const { container } = render(<TopBar />);
    const images = container.querySelectorAll("img");

    expect(images).toHaveLength(1);
    expect(images[0]).toHaveAttribute("src", "/brand/yupi-letras.svg");
    expect(container.querySelector('img[src*="yupi-logo"]')).toBeNull();
  });

  it("takes the lettering to the app home", () => {
    render(<TopBar />);

    expect(screen.getByRole("link", { name: "Yupi! · Inicio" })).toHaveAttribute("href", "/dashboard");
  });
});
