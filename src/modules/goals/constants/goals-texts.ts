export const GOALS_TEXTS = {
  title: "Metas",
  description: "Lo que quieres lograr, aporte a aporte.",
  newGoal: "Nueva meta",
  contribute: "Aportar",
  showArchived: "Mostrar archivadas",
  activeGoals: "Metas activas",
  totalSaved: "Total aportado",
  achievedNote: "Metas logradas",
  emptyTitle: "Aún no tienes metas",
  emptyDescription: "Crea una meta, por ejemplo unas vacaciones o un fondo para impuestos, y anota tus aportes.",
  loadError: "No pudimos cargar tus metas.",
  statusAchieved: "Lograda",
  statusArchived: "Archivada",
  achievedMessage: "¡Meta lograda!",
  overdueMessage: "Pasó tu fecha objetivo. Puedes moverla o seguir aportando.",
  noDate: "Sin fecha objetivo",
  historyTitle: "Historial",
  historyEmpty: "Aún no hay aportes.",
  withdrawalLabel: "Retiro",
  contributionLabel: "Aporte",
} as const;

export const GOAL_FORM_TEXTS = {
  createTitle: "Nueva meta",
  editTitle: "Editar meta",
  description: "Define cuánto quieres reunir. La fecha es opcional.",
  nameLabel: "Nombre",
  targetLabel: "Monto objetivo (S/)",
  dateLabel: "Fecha objetivo (opcional)",
  noteLabel: "Nota (opcional)",
} as const;

export const SOURCE_TEXTS = {
  label: "De dónde sale",
  fromPiggyAdd: "Desde la Alcancía",
  manualAdd: "Sin descontar de la Alcancía",
  fromPiggyWithdraw: "Devolver a la Alcancía",
  manualWithdraw: "Solo registrar el retiro",
  freeHint: "Libre en la Alcancía",
  heldHint: "Aportado desde la Alcancía",
  tooMuchFree: "El importe supera lo que tienes libre en la Alcancía.",
  fixedNote: "Este movimiento salió de la Alcancía: no se cambia de dónde sale.",
  fromPiggy: "De tu Alcancía",
  badge: "De la Alcancía",
} as const;

export const CONTRIBUTION_FORM_TEXTS = {
  addTitle: "Aportar a la meta",
  editTitle: "Editar movimiento",
  description: "Anótalo aquí: no mueve tu dinero ni cambia tus saldos.",
  addTab: "Aporte",
  withdrawTab: "Retiro",
  amountLabel: "Monto (S/)",
  dateLabel: "Fecha",
  noteLabel: "Nota (opcional)",
} as const;

export const GOAL_CONFIRM_TEXTS = {
  deleteGoalTitle: "Eliminar meta",
  deleteContributionTitle: "Eliminar movimiento",
} as const;
