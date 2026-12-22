export const PIGGY_TEXTS = {
  title: "Alcancía",
  description: "Aparta dinero real en una de tus cuentas.",
  piggySwitch: "Usar Alcancía",
  piggySwitchHint: "Elige una cuenta para tu ahorro. Reservar mueve dinero real a esa cuenta con una transferencia.",
  accountLabel: "Cuenta Alcancía",
  accountHint: "No puede ser una tarjeta de crédito. Queda fuera del dinero disponible.",
  noEligible: "Aún no tienes una cuenta que sirva como Alcancía. Crea una cuenta de efectivo, banco o billetera.",
  closingSwitch: "Guardar el historial de cierres",
  closingSwitchHint: "Al terminar cada período, Yupi! te muestra el balance y lo guarda en un historial. Puedes revisarlo desde la campana.",
  changeTitle: "Cambiar la cuenta Alcancía",
  changeDescription: "Las transferencias y cierres anteriores no cambian: solo la cuenta que se usa de ahora en adelante.",
  changeConfirm: "Cambiar cuenta",
  save: "Guardar",
  saved: "Alcancía guardada",
  loadError: "No pudimos cargar tu Alcancía. Tus datos están a salvo.",
  balanceLabel: "Saldo de la Alcancía",
  reserve: "Reservar",
  badge: "Alcancía",
  lockedInclude: "Esta cuenta es tu Alcancía: queda fuera del dinero disponible.",
} as const;

export const RESERVE_TEXTS = {
  title: "Reservar en la Alcancía",
  description: "Mueve dinero real de una cuenta a tu Alcancía. Es una transferencia: no cuenta como gasto.",
  sourceLabel: "Desde la cuenta",
  amountLabel: "Importe (S/)",
  confirm: "Reservar",
  saving: "Reservando...",
  noSources: "Necesitas otra cuenta con saldo para reservar.",
  success: "Reservado en tu Alcancía",
  note: "Reserva a la Alcancía",
} as const;

export const PIGGY_MESSAGES = {
  notEnabled: "Activa la Alcancía para reservar dinero.",
  accountRequired: "Elige la cuenta Alcancía.",
  accountInvalid: "Esa cuenta no sirve como Alcancía: elige una cuenta activa que no sea una tarjeta de crédito.",
  sourceInvalid: "Elige otra cuenta de origen: activa, que no sea una tarjeta de crédito ni la Alcancía.",
  notEnoughBalance: "La cuenta de origen no tiene saldo suficiente para reservar ese importe.",
  cannotArchive: "No se puede archivar la cuenta Alcancía mientras esté activa.",
  cannotDelete: "No se puede eliminar la cuenta Alcancía mientras esté activa.",
} as const;
