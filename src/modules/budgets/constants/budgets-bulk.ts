/** Most categories one "Presupuesto del mes" can set at once. */
export const BUDGETS_BULK_MAX = 100;

export const BUDGETS_BULK_TEXTS = {
  openButton: "Presupuesto del mes",
  title: "Presupuesto del mes",
  description: "Escribe cuánto piensas gastar en cada categoría. Deja vacías las que no quieras presupuestar.",
  expensesTitle: "Categorías de gasto",
  total: "Total presupuestado",
  categoriesCount: "Categorías",
  save: "Guardar presupuesto",
  saving: "Guardando...",
  noAmounts: "Escribe al menos un importe para guardar.",
  noCategoriesTitle: "Aún no tienes categorías de gasto",
  noCategoriesDescription: "Crea una categoría de gasto para poder presupuestarla.",
  goToCategories: "Ir a Categorías",
  loadError: "No pudimos cargar tus categorías y presupuestos. Tus datos están a salvo.",
} as const;
