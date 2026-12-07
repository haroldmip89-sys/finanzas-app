import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PoweredBySection } from "./powered-by-section";

describe("PoweredBySection", () => {
  it("shows the Claude logo with its name and the caption", () => {
    render(<PoweredBySection />);

    const section = screen.getByRole("region", { name: "Hecho con Claude Code" });
    expect(section).toHaveTextContent("Powered by Claude Code");
    expect(screen.getByRole("img", { name: "Claude" })).toBeInTheDocument();
  });

  it("gives the black letters a halo in the colour of the theme text so they show on both themes", () => {
    render(<PoweredBySection />);
    const logo = screen.getByRole("img", { name: "Claude" });

    // Light theme: a soft dark shadow. Dark theme: a white (foreground) halo, no fixed colours.
    expect(logo.className).toContain("[filter:drop-shadow(0_1px_1px_color-mix(in_oklab,var(--foreground)_35%,transparent))]");
    expect(logo.className).toContain("dark:[filter:drop-shadow(0_0_1px_var(--foreground))");
  });
});
