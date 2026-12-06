import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { TransferListItem } from "../types/transfer.types";
import { TransferDetailDialog } from "./transfer-detail-dialog";

const base: TransferListItem = {
  id: "99999999-9999-4999-8999-999999999999",
  fromAccountId: "a1",
  fromAccountName: "BCP Ahorros",
  toAccountId: "a2",
  toAccountName: "Yape",
  amountCents: 15000,
  date: "2026-11-14",
  note: "Para el almuerzo de la semana",
};

function renderDialog(transfer: TransferListItem | null) {
  const handlers = { onClose: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() };
  render(<TransferDetailDialog transfer={transfer} {...handlers} />);
  return handlers;
}

describe("TransferDetailDialog", () => {
  it("renders nothing while there is no transfer", () => {
    renderDialog(null);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows origin, destination, amount and date, with a neutral amount", async () => {
    renderDialog(base);

    const list = (await screen.findByRole("dialog")).querySelector("dl") as HTMLElement;
    expect(within(list).getByText("BCP Ahorros")).toBeInTheDocument();
    expect(within(list).getByText("Yape")).toBeInTheDocument();
    expect(within(list).getByText("S/ 150.00")).toBeInTheDocument();
    expect(within(list).getByText("14 nov 2026")).toBeInTheDocument();
  });

  it("shows the whole note when there is one", async () => {
    renderDialog(base);

    expect(await screen.findByText("Comentario")).toBeInTheDocument();
    expect(screen.getByText("Para el almuerzo de la semana")).toBeInTheDocument();
  });

  it("omits the comment block without a note", async () => {
    renderDialog({ ...base, note: null });
    await screen.findByRole("dialog");

    expect(screen.queryByText("Comentario")).not.toBeInTheDocument();
  });

  it("calls edit and delete with the transfer", async () => {
    const user = userEvent.setup();
    const handlers = renderDialog(base);

    await user.click(await screen.findByRole("button", { name: "Editar" }));
    await user.click(screen.getByRole("button", { name: "Eliminar" }));

    expect(handlers.onEdit).toHaveBeenCalledWith(base);
    expect(handlers.onDelete).toHaveBeenCalledWith(base);
  });
});
