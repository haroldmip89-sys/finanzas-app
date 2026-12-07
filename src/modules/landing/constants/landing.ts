export const LANDING_TEXTS = {
  brandName: "Yupi!",
  heroTitle: "Sabe cuánto puedes gastar de verdad",
  heroDescription:
    "Yupi! te ayuda a controlar tus ingresos, gastos y presupuestos en soles, y a evitar las compras impulsivas, sin complicarte.",
  signIn: "Iniciar sesión",
  signUp: "Crear cuenta",
  heroImageAlt:
    "Yupi, el cerdito de la app, celebrando junto a una pila de monedas y un teléfono con tus finanzas.",
  previewTitle: "Así se ve tu dinero disponible",
  previewExampleBadge: "Ejemplo",
  previewLabel: "Dinero disponible",
  previewEstimate: "Estimado",
  previewBudget: "Pendiente en presupuestos",
  featuresTitle: "Todo lo que necesitas, sin ruido",
  footer: "Yupi - Todos los derechos reservados",
  footerCopyright: "Copyright",
} as const;

/** Example figures of the preview card: they are not anyone's real data. */
export const LANDING_PREVIEW_EXAMPLE = {
  availableCents: 125000,
  budgetPendingCents: 72000,
} as const;

export const LANDING_FEATURES = [
  {
    id: "available",
    title: "Sabe cuánto puedes gastar",
    description: "Tu dinero disponible, calculado con tus cuentas, tarjetas y presupuestos.",
  },
  {
    id: "mindful",
    title: "Evita compras impulsivas",
    description: "Una pausa opcional antes de comprar y un registro de lo que decidiste no gastar.",
  },
  {
    id: "budgets",
    title: "Controla tus presupuestos",
    description: "Límites por categoría y tu avance de la semana y del mes, en calma.",
  },
  {
    id: "goals",
    title: "Ahorra para lo que quieres",
    description: "Metas simples con aportes y una barra de avance.",
  },
] as const;
