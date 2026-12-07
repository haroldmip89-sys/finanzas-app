import { ArrowLeftRight, CircleMinus, CirclePlus, Lightbulb, ListChecks, Scale, type LucideIcon } from "lucide-react";

import type { QuickAddKind } from "../hooks/use-quick-add";

export type QuickAction = {
  kind: QuickAddKind;
  label: string;
  icon: LucideIcon;
  /** Colour of the function: border and label of the button, and the tile of the icon. */
  border: string;
  text: string;
  tint: string;
};

/** The big one-tap buttons of Inicio, each in the colour of what it does. */
export const QUICK_ACTIONS: QuickAction[] = [
  {
    kind: "expense",
    label: "Nuevo gasto",
    icon: CircleMinus,
    border: "border-destructive/70 hover:border-destructive",
    text: "text-destructive",
    tint: "bg-destructive/12 text-destructive dark:bg-destructive/15",
  },
  {
    kind: "income",
    label: "Nuevo ingreso",
    icon: CirclePlus,
    border: "border-income/70 hover:border-income",
    text: "text-income",
    tint: "bg-income/12 text-income dark:bg-income/15",
  },
  {
    kind: "transfer",
    label: "Transferir",
    icon: ArrowLeftRight,
    border: "border-primary/70 hover:border-primary",
    text: "text-primary",
    tint: "bg-primary/12 text-primary dark:bg-primary/15",
  },
  {
    kind: "calibrate",
    label: "Calibrar saldos",
    icon: Scale,
    border: "border-info/70 hover:border-info",
    text: "text-info",
    tint: "bg-info/12 text-info dark:bg-info/15",
  },
  {
    kind: "evaluate",
    label: "Evaluar compra",
    icon: Lightbulb,
    border: "border-warning/70 hover:border-warning",
    text: "text-warning",
    tint: "bg-warning/12 text-warning dark:bg-warning/15",
  },
  {
    kind: "daily-summary",
    label: "Resumen diario",
    icon: ListChecks,
    border: "border-debt/70 hover:border-debt",
    text: "text-debt",
    tint: "bg-debt/12 text-debt dark:bg-debt/15",
  },
];
