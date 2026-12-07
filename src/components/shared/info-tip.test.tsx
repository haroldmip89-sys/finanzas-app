import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { InfoTip } from "./info-tip";

describe("InfoTip", () => {
  it("opens the bubble on click and closes it with another click", async () => {
    const user = userEvent.setup();
    render(<InfoTip label="Más información" text="Es una explicación." />);
    const trigger = screen.getByRole("button", { name: "Más información" });

    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Es una explicación.")).not.toBeInTheDocument();

    await user.click(trigger);
    expect(await screen.findByText("Es una explicación.")).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await user.click(trigger);
    await waitForGone("Es una explicación.");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("does not open on hover", async () => {
    const user = userEvent.setup();
    render(<InfoTip label="Más información" text="Es una explicación." />);

    await user.hover(screen.getByRole("button", { name: "Más información" }));

    expect(screen.queryByText("Es una explicación.")).not.toBeInTheDocument();
  });

  it("closes with Escape", async () => {
    const user = userEvent.setup();
    render(<InfoTip label="Más información" text="Es una explicación." />);

    await user.click(screen.getByRole("button", { name: "Más información" }));
    expect(await screen.findByText("Es una explicación.")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await waitForGone("Es una explicación.");
  });

  it("uses the children as the visible trigger and keeps its text as the name", async () => {
    const user = userEvent.setup();
    render(
      <InfoTip label="Más información sobre Estimado" text="Es una estimación.">
        Estimado
      </InfoTip>,
    );

    await user.click(screen.getByRole("button", { name: "Estimado" }));

    expect(await screen.findByText("Es una estimación.")).toBeInTheDocument();
  });

  it("puts Yupi thinking inside the bubble when it opens", async () => {
    const user = userEvent.setup();
    render(<InfoTip label="Más información" text="Es una explicación." />);

    await user.click(screen.getByRole("button", { name: "Más información" }));

    expect(await screen.findByText("Es una explicación.")).toBeInTheDocument();
    expect(document.querySelector('svg[data-pose="thinking"]')).toBeInTheDocument();
  });
});

async function waitForGone(text: string) {
  await waitFor(() => expect(screen.queryByText(text)).not.toBeInTheDocument());
}
