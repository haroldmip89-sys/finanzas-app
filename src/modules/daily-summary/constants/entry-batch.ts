/** The most movements one summary can create. */
export const MAX_BATCH_ENTRIES = 100;

export const BATCH_MESSAGES = {
  noEntries: "Escribe al menos un importe.",
  tooMany: `Máximo ${MAX_BATCH_ENTRIES} movimientos por envío.`,
  invalidAccount: "Una de las cuentas no existe o está archivada.",
  invalidCategory: "Una de las categorías no existe, está archivada o no corresponde al tipo.",
} as const;
