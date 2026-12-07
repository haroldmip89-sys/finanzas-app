/** Categories shown at first in each section; "Ver todas" reveals the rest. */
export const FEATURED_CATEGORIES = 4;

/** Reminder under the date when that day already has movements. */
export function dayMovementsReminder(count: number, isToday: boolean): string {
  const when = isToday ? "hoy" : "este día";
  const what = count === 1 ? `Ya registraste 1 movimiento ${when}. Revísalo` : `Ya registraste ${count} movimientos ${when}. Revísalos`;
  return `${what} para no repetir gastos.`;
}

export const SUMMARY_TEXT = {
  title: "Resumen del día",
  description: "Escribe los importes del día directo en cada categoría y guárdalos todos juntos.",
  date: "Fecha",
  expenses: "Gastos",
  incomes: "Ingresos",
  showAll: "Ver todas",
  showLess: "Ver menos",
  totalExpenses: "Gastos",
  totalIncomes: "Ingresos",
  net: "Balance neto",
  save: "Guardar resumen",
  saving: "Guardando...",
  accountsLabel: "Cuentas",
  noEntries: "Escribe al menos un importe para guardar.",
  noAccountsTitle: "Aún no tienes cuentas",
  noAccountsDescription: "Crea una cuenta para registrar tus movimientos.",
  goToAccounts: "Ir a Cuentas",
} as const;
