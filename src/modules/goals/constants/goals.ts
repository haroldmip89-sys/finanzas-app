export const GOAL_NAME_MAX = 60;
export const GOAL_NOTE_MAX = 120;

export const GOAL_NOT_FOUND_MESSAGE = "La meta no existe.";
export const CONTRIBUTION_NOT_FOUND_MESSAGE = "El aporte no existe.";
export const GOAL_HAS_CONTRIBUTIONS_MESSAGE =
  "Esta meta tiene aportes: archívala para conservar su historial.";
export const WITHDRAWAL_TOO_BIG_MESSAGE = "El retiro supera lo que llevas en esta meta.";
export const GOAL_ARCHIVED_MESSAGE = "La meta está archivada: desarchívala para aportar.";
export const REMOVE_CONTRIBUTION_BELOW_ZERO_MESSAGE =
  "Quitar este aporte dejaría la meta por debajo de 0: elimina antes los retiros posteriores.";

export const GOALS_DISCLAIMER = "Las metas no mueven tu dinero: anota aquí lo que vas apartando.";

export const FROM_PIGGY_MESSAGES = {
  piggyOff: "Activa la Alcancía para aportar desde ella.",
  notEnoughFree: "El importe supera lo que tienes libre en la Alcancía.",
  givesBackTooMuch: "No puedes devolver a la Alcancía más de lo que aportaste desde ella a esta meta.",
} as const;
