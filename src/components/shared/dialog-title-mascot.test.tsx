import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

function renderTitle(pose?: "happy") {
  render(
    <Dialog open>
      <DialogContent>
        <DialogHeader>
          <DialogTitle pose={pose}>Nueva transacción</DialogTitle>
          <DialogDescription>Descripción</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>,
  );
}

describe("DialogTitle with a mascot", () => {
  it("draws a small, still and decorative mascot next to the title when it has a pose", () => {
    renderTitle("happy");

    const title = screen.getByRole("heading", { name: "Nueva transacción" });
    const mascot = title.querySelector("svg");
    expect(mascot).toHaveAttribute("data-pose", "happy");
    expect(mascot).toHaveAttribute("aria-hidden", "true");
    expect(mascot).not.toHaveClass("mascot-animated");
  });

  it("draws nothing without a pose", () => {
    renderTitle();

    expect(screen.getByRole("heading", { name: "Nueva transacción" }).querySelector("svg")).toBeNull();
  });
});
