export const AVOIDED_DETAIL_TITLE = "Detalle de la compra evitada";

export const AVOIDED_DETAIL_LABELS = {
  status: "Estado",
  amount: "Importe",
  category: "Categoría",
  reason: "Motivo",
  date: "Fecha",
} as const;

export const AVOIDED_STATUS_LABELS = {
  avoided: "Evitada",
  postponed: "Pospuesta",
} as const;

export const AVOIDED_NO_VALUE = "Sin indicar";

export const AVOIDED_DETAIL_ACTIONS = {
  edit: "Editar",
  delete: "Eliminar",
  markAvoided: "Marcar como evitada",
} as const;
