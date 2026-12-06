import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { TransactionListItem } from "../types/transaction.types";
import { TransactionDetailDialog } from "./transaction-detail-dialog";

const base: TransactionListItem = {
  id: "99999999-9999-4999-8999-999999999999",
  type: "expense",
  amountCents: 12680,
  date: "2026-11-12",
  note: "Compras de la semana: leche, pan y frutas",
  accountId: "a1",
  accountName: "BCP Ahorros",
  categoryId: "c1",
  categoryName: "Comida",
  categoryIcon: "utensils",
  isAdjustment: false,
};

function renderDialog(transaction: TransactionListItem | null) {
  const handlers = { onClose: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() };
  render(<TransactionDetailDialog transaction={transaction} {...handlers} />);
  return handlers;
}

describe("TransactionDetailDialog", () => {
  it("renders nothing while there is no transaction", () => {
    renderDialog(null);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the type, the amount with its sign, the category, the account and the date", async () => {
    renderDialog(base);

    const list = (await screen.findByRole("dialog")).querySelector("dl") as HTMLElement;
    expect(within(list).getByText("Gasto")).toBeInTheDocument();
    expect(within(list).getByText(/−S\/\s126\.80/)).toBeInTheDocument();
    expect(within(list).getByText("Comida")).toBeInTheDocument();
    expect(within(list).getByText("BCP Ahorros")).toBeInTheDocument();
    expect(within(list).getByText("12 nov 2026")).toBeInTheDocument();
  });

  it("shows an income with a plus sign", async () => {
    renderDialog({ ...base, type: "income", amountCents: 320000, note: null });

    expect(await screen.findByText("Ingreso")).toBeInTheDocument();
    expect(screen.getByText(/\+S\/\s3,200\.00/)).toBeInTheDocument();
  });

  it("shows the whole note when there is one", async () => {
    renderDialog(base);

    expect(await screen.findByText("Comentario")).toBeInTheDocument();
    expect(screen.getByText("Compras de la semana: leche, pan y frutas")).toBeInTheDocument();
  });

  it("omits the comment block when there is no note", async () => {
    renderDialog({ ...base, note: null });
    await screen.findByRole("dialog");

    expect(screen.queryByText("Comentario")).not.toBeInTheDocument();
  });

  it("calls edit and delete with the transaction", async () => {
    const user = userEvent.setup();
    const handlers = renderDialog(base);

    await user.click(await screen.findByRole("button", { name: "Editar" }));
    await user.click(screen.getByRole("button", { name: "Eliminar" }));

    expect(handlers.onEdit).toHaveBeenCalledWith(base);
    expect(handlers.onDelete).toHaveBeenCalledWith(base);
  });

  it("does not offer to edit a balance adjustment, but does offer to delete it", async () => {
    renderDialog({ ...base, isAdjustment: true, type: "income", categoryName: "Calibración", note: null });

    expect(await screen.findByText("Ajuste de saldo")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Eliminar" })).toBeInTheDocument();
  });

  it("closes with the close button", async () => {
    const user = userEvent.setup();
    const handlers = renderDialog(base);

    await user.click(await screen.findByRole("button", { name: "Cerrar" }));

    expect(handlers.onClose).toHaveBeenCalled();
  });
});
