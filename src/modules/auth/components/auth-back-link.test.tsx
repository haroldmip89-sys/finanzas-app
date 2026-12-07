import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const clerk = vi.hoisted(() => ({ loaded: true, isSignedIn: false }));
vi.mock("@clerk/nextjs", () => ({
  useAuth: () => ({ isSignedIn: clerk.isSignedIn }),
  // Like Clerk's own: its children only exist once clerk-js has loaded.
  ClerkLoaded: ({ children }: { children: ReactNode }) => (clerk.loaded ? <>{children}</> : null),
}));

import { AuthBackLink } from "./auth-back-link";

describe("AuthBackLink", () => {
  beforeEach(() => {
    clerk.loaded = true;
    clerk.isSignedIn = false;
  });

  it("goes back to the welcome page once the form is there", () => {
    render(<AuthBackLink />);

    expect(screen.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/");
  });

  it("is not shown while Clerk is still loading, when the form area is empty", () => {
    clerk.loaded = false;
    const { container } = render(<AuthBackLink />);

    expect(container).toBeEmptyDOMElement();
  });

  it("goes away once the person is signed in, when the form disappears", () => {
    clerk.isSignedIn = true;
    const { container } = render(<AuthBackLink />);

    expect(container).toBeEmptyDOMElement();
  });
});
