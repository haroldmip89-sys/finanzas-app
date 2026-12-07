import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/shared/theme-toggle", () => ({ ThemeToggle: () => <button type="button">Tema</button> }));
vi.mock("@/components/shared/image-carousel", () => ({ ImageCarousel: () => <div /> }));
vi.mock("@clerk/nextjs", () => ({
  useAuth: () => ({ isSignedIn: false }),
  ClerkLoaded: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import { AuthSplitLayout } from "./auth-split-layout";

describe("AuthSplitLayout", () => {
  it("shows the form it is given", () => {
    render(
      <AuthSplitLayout>
        <p>Formulario</p>
      </AuthSplitLayout>,
    );

    expect(screen.getByText("Formulario")).toBeInTheDocument();
  });

  it("has a visible way back to the welcome page under the form", () => {
    render(
      <AuthSplitLayout>
        <p>Formulario</p>
      </AuthSplitLayout>,
    );
    const back = screen.getByRole("link", { name: "Volver al inicio" });

    expect(back).toHaveAttribute("href", "/");
    // It comes after the form, so it is the last thing a person meets.
    expect(screen.getByText("Formulario").compareDocumentPosition(back) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("shows only the Yupi! lettering in the corner: no pig icon and no text next to it", () => {
    const { container } = render(
      <AuthSplitLayout>
        <p>Formulario</p>
      </AuthSplitLayout>,
    );
    const logo = screen.getByRole("link", { name: "Yupi! · Inicio" });

    expect(logo.querySelector("img")).toHaveAttribute("src", "/brand/yupi-letras.svg");
    expect(logo.textContent).toBe("");
    expect(container.querySelector('img[src*="yupi-logo"]')).toBeNull();
  });

  it("keeps the logo link to the welcome page too", () => {
    render(
      <AuthSplitLayout>
        <p>Formulario</p>
      </AuthSplitLayout>,
    );

    expect(screen.getByRole("link", { name: "Yupi! · Inicio" })).toHaveAttribute("href", "/");
  });
});
