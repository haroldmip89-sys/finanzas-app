import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const clerk = vi.hoisted(() => ({ isAuthenticated: false }));
const nav = vi.hoisted(() => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));
vi.mock("@clerk/nextjs/server", () => ({ auth: async () => ({ isAuthenticated: clerk.isAuthenticated }) }));
vi.mock("@clerk/nextjs", () => ({ SignIn: () => <div>Formulario de Clerk</div> }));
vi.mock("next/navigation", () => nav);
vi.mock("@/modules/auth/components/auth-split-layout", () => ({
  AuthSplitLayout: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));

import SignInPage from "./page";

describe("SignInPage", () => {
  beforeEach(() => {
    clerk.isAuthenticated = false;
    nav.redirect.mockClear();
  });

  it("shows the Clerk form to someone who is not signed in", async () => {
    render(await SignInPage());

    expect(screen.getByText("Formulario de Clerk")).toBeInTheDocument();
    expect(nav.redirect).not.toHaveBeenCalled();
  });

  it("sends a signed-in person to the app, so the back button never gets trapped here", async () => {
    clerk.isAuthenticated = true;

    await expect(SignInPage()).rejects.toThrow("NEXT_REDIRECT:/dashboard");
    expect(nav.redirect).toHaveBeenCalledWith("/dashboard");
  });
});
