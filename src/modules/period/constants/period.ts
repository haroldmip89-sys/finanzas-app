import { PERIOD_START_DAY_MAX, PERIOD_START_DAY_MIN } from "@/lib/dates";

export const DEFAULT_PERIOD_START_DAY = PERIOD_START_DAY_MIN;

export const PERIOD_TEXTS = {
  title: "Período del balance",
  description: "El día desde el que cuenta tu balance, por ejemplo tu día de cobro.",
  dayLabel: "Mi período empieza el día",
  dayHint: "Solo afecta a la tarjeta Balance del período. Tus presupuestos y gráficos siguen por mes.",
  save: "Guardar",
  saved: "Período guardado",
  loadError: "No pudimos cargar tu período. Tus datos están a salvo.",
  invalidDay: `El día debe estar entre ${PERIOD_START_DAY_MIN} y ${PERIOD_START_DAY_MAX}`,
} as const;

/** "Tu período va del 28 de cada mes al 27 del siguiente". */
export function periodExample(startDay: number): string {
  if (startDay === DEFAULT_PERIOD_START_DAY) return "Tu período es el mes calendario: del 1 al último día de cada mes.";
  return `Tu período va del ${startDay} de cada mes al ${startDay - 1} del siguiente.`;
}

/** Text of the info bubble of the balance card. */
export function periodInfoText(startDay: number): string {
  const adjustments = "Los ajustes de saldo no se cuentan en estos totales.";
  if (startDay === DEFAULT_PERIOD_START_DAY) {
    return `Tu período es el mes calendario (puedes cambiarlo en Ajustes). ${adjustments}`;
  }
  return `Tu período empieza el día ${startDay} de cada mes (cámbialo en Ajustes). ${adjustments}`;
}

export const PERIOD_DAY_OPTIONS = Array.from(
  { length: PERIOD_START_DAY_MAX - PERIOD_START_DAY_MIN + 1 },
  (_, i) => ({ id: String(PERIOD_START_DAY_MIN + i), name: String(PERIOD_START_DAY_MIN + i) }),
);
