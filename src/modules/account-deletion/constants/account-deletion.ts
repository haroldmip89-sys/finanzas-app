/** The word the person must type to enable the final button. Compared exactly (capitals). */
export const DELETE_CONFIRMATION_WORD = "ELIMINAR";

/** Where the person lands after deleting the account, to see the notice. */
export const ACCOUNT_DELETED_REDIRECT = "/?cuenta=eliminada";
export const ACCOUNT_DELETED_QUERY = { key: "cuenta", value: "eliminada" } as const;

export const IDENTITY_FAILED_MESSAGE =
  "Borramos tus datos, pero no pudimos cerrar tu cuenta. Inténtalo de nuevo.";
export const CONFIRMATION_INVALID_MESSAGE = `Escribe ${DELETE_CONFIRMATION_WORD} para confirmar.`;

export const DELETE_ACCOUNT_TEXTS = {
  sectionTitle: "Zona de peligro",
  sectionDescription: "Estas acciones no se pueden deshacer.",
  openButton: "Eliminar mi cuenta",
  dialogTitle: "Eliminar mi cuenta",
  dialogDescription:
    "Se borrarán tus cuentas, categorías, movimientos, presupuestos, metas y compras evitadas, y también tu acceso a Yupi!. No se puede deshacer. Si vuelves a registrarte con el mismo correo o con Google, empezarás de cero.",
  confirmLabel: `Escribe ${DELETE_CONFIRMATION_WORD} para confirmar`,
  cancel: "Cancelar",
  confirmButton: "Eliminar para siempre",
  deleting: "Eliminando...",
  deletedNotice: "Tu cuenta fue eliminada. Puedes crear una nueva cuando quieras.",
} as const;
