import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Wallet } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { ResourceCard } from "./resource-card";

function renderCard(props: Partial<Parameters<typeof ResourceCard>[0]> = {}) {
  const onEdit = vi.fn();
  render(
    <ul>
      <ResourceCard
        icon={Wallet}
        title="BCP"
        subtitle="Débito"
        value="S/ 10.00"
        actions={[{ label: "Editar", onSelect: onEdit }]}
        menuLabel="Acciones de BCP"
        {...props}
      />
    </ul>,
  );
  return { onEdit };
}

describe("ResourceCard", () => {
  it("is not clickable without onSelect: only the menu is a button", () => {
    renderCard();

    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Acciones de BCP" })).toBeInTheDocument();
  });

  it("makes the body a button that calls onSelect", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    renderCard({ onSelect, selectLabel: "Ver detalle de BCP" });

    await user.click(screen.getByRole("button", { name: "Ver detalle de BCP" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("keeps the menu working and does not select when it is used", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    const { onEdit } = renderCard({ onSelect, selectLabel: "Ver detalle de BCP" });

    await user.click(screen.getByRole("button", { name: "Acciones de BCP" }));
    await user.click(await screen.findByRole("menuitem", { name: "Editar" }));

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("can be selected with the keyboard", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    renderCard({ onSelect, selectLabel: "Ver detalle de BCP" });

    screen.getByRole("button", { name: "Ver detalle de BCP" }).focus();
    await user.keyboard("{Enter}");

    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
