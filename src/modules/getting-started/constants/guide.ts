export const GUIDE_TEXTS = {
  title: "Primeros pasos",
  description: "El orden para empezar con Yupi!, sin prisa.",
  groups: {
    essential: "Para empezar",
    daily: "Cada día",
    optional: "Cuando quieras",
  },
  done: "Hecho",
  markDone: "Marcar como hecho",
  unmarkDone: "Quitar la marca",
  showOptional: "Ver lo opcional",
  hideOptional: "Ocultar lo opcional",
  loadError: "No pudimos cargar tu avance. Tus datos están a salvo.",
  allDoneTitle: "¡Listo para empezar!",
  allDoneText: "Ya tienes lo esencial. Ahora anota tus gastos e ingresos cada día.",
  mascotLabel: "Yupi con gafas de sol y gorra",
  faqLink: "¿Dudas? Mira las preguntas frecuentes",
} as const;

export const GET_STARTED_CARD_TEXTS = {
  title: "Empieza aquí",
  next: "Siguiente paso",
  dismiss: "Ahora no",
} as const;

/** "1 de 2 pasos". */
export function progressLabel(done: number, total: number): string {
  return `${done} de ${total} ${total === 1 ? "paso" : "pasos"}`;
}

export const GET_STARTED_DISMISSED_KEY = "yupi:hide-getting-started";

/** The optional steps the person marked as done by hand, on this device. */
export const GET_STARTED_OPTIONAL_KEY = "yupi:guide-optional-checked";
