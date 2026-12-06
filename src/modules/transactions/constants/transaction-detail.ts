export const TRANSACTION_DETAIL_TITLE = "Detalle de la transacción";
export const TRANSFER_DETAIL_TITLE = "Detalle de la transferencia";

export const DETAIL_LABELS = {
  type: "Tipo",
  amount: "Importe",
  category: "Categoría",
  account: "Cuenta",
  date: "Fecha",
  from: "Cuenta de origen",
  to: "Cuenta de destino",
} as const;

export const TRANSACTION_TYPE_LABELS = {
  expense: "Gasto",
  income: "Ingreso",
  adjustment: "Ajuste de saldo",
} as const;

export const DETAIL_ACTIONS = { edit: "Editar", delete: "Eliminar" } as const;
