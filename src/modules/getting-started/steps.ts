export type GuideStepId = "accounts" | "categories" | "budgets" | "register" | "goals" | "cards" | "adjust";
export type GuideGroup = "essential" | "daily" | "optional";

export type GuideStep = {
  id: GuideStepId;
  group: GuideGroup;
  title: string;
  /** One line, always visible. */
  summary: string;
  /** Two lines more, shown when the person opens the step. */
  detail: string;
  href: string;
  /** Label of the button that opens the screen of the step. */
  action: string;
  /** True when it counts for the progress: the app needs it to work. */
  tracked: boolean;
};

/** The order to start with Yupi!, from the essentials to what can wait. */
export const GUIDE_STEPS: GuideStep[] = [
  {
    id: "accounts",
    group: "essential",
    title: "Crea tus cuentas con su saldo",
    summary: "Efectivo, banco o billetera, con lo que tienes hoy en cada una.",
    detail:
      "Escribe el saldo inicial de cada cuenta. Después Yupi! lo va actualizando con cada movimiento que anotes.",
    href: "/accounts",
    action: "Ir a Cuentas",
    tracked: true,
  },
  {
    id: "categories",
    group: "essential",
    title: "Revisa tus categorías",
    summary: "Ya vienen unas básicas: agrega las que quieras.",
    detail: "Las categorías ordenan tus gastos e ingresos y son la base de tus presupuestos.",
    href: "/categories",
    action: "Ir a Categorías",
    tracked: false,
  },
  {
    id: "budgets",
    group: "essential",
    title: "Asigna tu presupuesto del mes",
    summary: "Cuánto piensas gastar en cada categoría.",
    detail: "Con tu presupuesto, Yupi! te dice cuánto te queda por gastar sin pasarte. Con esto ya está lista.",
    href: "/analysis",
    action: "Ir a Presupuestos",
    tracked: true,
  },
  {
    id: "register",
    group: "daily",
    title: "Anota tus gastos e ingresos",
    summary: "Cada día, en un momento: lo que gastaste y lo que ganaste.",
    detail: "Usa el botón + o el resumen del día para registrar todo de una vez.",
    href: "/transactions",
    action: "Ir a Movimientos",
    tracked: false,
  },
  {
    id: "goals",
    group: "optional",
    title: "Ponte una meta de ahorro",
    summary: "Por ejemplo unas vacaciones o un fondo de emergencia.",
    detail: "Anota tus aportes y mira cuánto falta. Una meta no mueve tu dinero.",
    href: "/goals",
    action: "Ir a Metas",
    tracked: false,
  },
  {
    id: "cards",
    group: "optional",
    title: "Agrega tus tarjetas de crédito",
    summary: "Para ver cuánto debes y cuánto compras con ellas.",
    detail: "Crea la tarjeta como una cuenta de tipo tarjeta y paga desde la opción Pagar tarjeta.",
    href: "/accounts",
    action: "Ir a Cuentas",
    tracked: false,
  },
  {
    id: "adjust",
    group: "optional",
    title: "Calibra o transfiere entre tus cuentas",
    summary: "Corrige un saldo o mueve dinero de una cuenta a otra.",
    detail:
      "Calibrar iguala el saldo de Yupi! con el de tu banco. Transferir mueve dinero sin contarlo como gasto.",
    href: "/transfers",
    action: "Ir a Transferencias",
    tracked: false,
  },
];

export function stepsOf(group: GuideGroup): GuideStep[] {
  return GUIDE_STEPS.filter((step) => step.group === group);
}
