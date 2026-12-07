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

  it("has no icon: the Yupi! lettering goes in the middle of the header, not here", () => {
    clerk.useUser.mockReturnValue({ user: { firstName: "Harold" } });
    const { container } = render(<Greeting />);

    expect(container.querySelector("img")).toBeNull();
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
