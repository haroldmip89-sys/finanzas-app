import { DEFAULT_ACCOUNT_COLOR, isAccountColor, type AccountColorKey } from "@/lib/account-colors";

export type AccountColorStyle = {
  label: string;
  /** Fondo del color, para el botón seleccionado y las muestras. */
  bg: string;
  /** Texto sobre ese fondo (contraste mínimo 4.5:1). */
  onBg: string;
  /** Punto pequeño del color, para el botón sin seleccionar. */
  dot: string;
  /** Borde del color. */
  border: string;
};

/** Clases completas (Tailwind solo ve las que están escritas enteras). */
export const ACCOUNT_COLOR_STYLES: Record<AccountColorKey, AccountColorStyle> = {
  violet: {
    label: "Violeta",
    bg: "bg-account-violet",
    onBg: "text-account-violet-foreground",
    dot: "bg-account-violet",
    border: "border-account-violet",
  },
  blue: {
    label: "Azul",
    bg: "bg-account-blue",
    onBg: "text-account-blue-foreground",
    dot: "bg-account-blue",
    border: "border-account-blue",
  },
  teal: {
    label: "Turquesa",
    bg: "bg-account-teal",
    onBg: "text-account-teal-foreground",
    dot: "bg-account-teal",
    border: "border-account-teal",
  },
  green: {
    label: "Verde",
    bg: "bg-account-green",
    onBg: "text-account-green-foreground",
    dot: "bg-account-green",
    border: "border-account-green",
  },
  amber: {
    label: "Ámbar",
    bg: "bg-account-amber",
    onBg: "text-account-amber-foreground",
    dot: "bg-account-amber",
    border: "border-account-amber",
  },
  orange: {
    label: "Naranja",
    bg: "bg-account-orange",
    onBg: "text-account-orange-foreground",
    dot: "bg-account-orange",
    border: "border-account-orange",
  },
  red: {
    label: "Rojo",
    bg: "bg-account-red",
    onBg: "text-account-red-foreground",
    dot: "bg-account-red",
    border: "border-account-red",
  },
  pink: {
    label: "Rosa",
    bg: "bg-account-pink",
    onBg: "text-account-pink-foreground",
    dot: "bg-account-pink",
    border: "border-account-pink",
  },
};

/** The style of a stored colour; an unknown or missing one falls back to violet. */
export function accountColorStyle(color: string | null | undefined): AccountColorStyle {
  return ACCOUNT_COLOR_STYLES[color && isAccountColor(color) ? color : DEFAULT_ACCOUNT_COLOR];
}
