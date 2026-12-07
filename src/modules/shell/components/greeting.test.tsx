import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const clerk = vi.hoisted(() => ({ useUser: vi.fn() }));
vi.mock("@clerk/nextjs", () => ({ useUser: clerk.useUser }));

import { Greeting } from "./greeting";

describe("Greeting", () => {
  beforeEach(() => clerk.useUser.mockReset());

  it("says Hola small and the first name, linking to the dashboard", () => {
    clerk.useUser.mockReturnValue({ user: { firstName: "Harold" } });
    render(<Greeting />);

    expect(screen.getByText("Hola")).toHaveClass("text-xs");
    expect(screen.getByText("Harold")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Hola, Harold/ })).toHaveAttribute("href", "/dashboard");
  });

  it("shows the 3D Yupi to the left of the greeting, as a decoration", () => {
    clerk.useUser.mockReturnValue({ user: { firstName: "Harold" } });
    const { container } = render(<Greeting />);
    const link = screen.getByRole("link", { name: /Hola, Harold/ });
    const pig = link.querySelector("img")!;

    expect(decodeURIComponent(pig.getAttribute("src") ?? "")).toContain("/yupi-logo.png");
    expect(pig).toHaveAttribute("alt", "");
    expect(link.firstElementChild).toBe(pig);
    expect(container.querySelectorAll("img")).toHaveLength(1);
  });

  it("says only Hola while the user loads or has no first name", () => {
    clerk.useUser.mockReturnValue({ user: null });
    render(<Greeting />);

    expect(screen.getByText("Hola")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("href", "/dashboard");
  });

  it("ignores a blank first name", () => {
    clerk.useUser.mockReturnValue({ user: { firstName: "  " } });
    render(<Greeting />);

    expect(screen.getByText("Hola")).toBeInTheDocument();
  });
});
