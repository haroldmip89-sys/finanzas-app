import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./page-transition", () => ({ PageTransition: ({ children }: { children: React.ReactNode }) => <>{children}</> }));

import { AppShell } from "./app-shell";

function setup() {
  render(
    <AppShell sidebar={<aside>Menú lateral</aside>}>
      <p>Contenido</p>
    </AppShell>,
  );
}

describe("AppShell", () => {
  beforeEach(() => window.localStorage.clear());

  it("shows the sidebar and the content", () => {
    setup();
    expect(screen.getByText("Menú lateral")).toBeInTheDocument();
    expect(screen.getByText("Contenido")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ocultar menú" })).toHaveAttribute("aria-expanded", "true");
  });

  it("hides and shows the sidebar with the hamburger button, and gives the content the full width", async () => {
    const user = userEvent.setup();
    setup();
    const main = screen.getByRole("main");
    expect(main).toHaveClass("md:ml-22");

    await user.click(screen.getByRole("button", { name: "Ocultar menú" }));
    expect(screen.queryByText("Menú lateral")).not.toBeInTheDocument();
    expect(main).toHaveClass("md:ml-0");
    expect(screen.getByRole("button", { name: "Mostrar menú" })).toHaveAttribute("aria-expanded", "false");

    await user.click(screen.getByRole("button", { name: "Mostrar menú" }));
    expect(screen.getByText("Menú lateral")).toBeInTheDocument();
  });

  it("does not let the content overflow: no fixed width next to the side margin", () => {
    setup();
    expect(screen.getByRole("main")).toHaveClass("md:w-auto");
  });
});
