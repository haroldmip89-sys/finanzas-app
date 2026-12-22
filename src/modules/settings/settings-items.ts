import { BookOpen, CalendarRange, CircleHelp, Compass, History, PiggyBank, Lightbulb, ShieldCheck, Tags, type LucideIcon } from "lucide-react";

export type SettingsItem = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

// Future settings (reserves, planning period, mindful purchase) are added here.
export const settingsItems: SettingsItem[] = [
  {
    href: "/guide",
    title: "Primeros pasos",
    description: "El orden para empezar con Yupi!.",
    icon: Compass,
  },
  {
    href: "/categories",
    title: "Categorías",
    description: "Organiza tus ingresos y gastos.",
    icon: Tags,
  },
  {
    href: "/avoided",
    title: "Compras evitadas",
    description: "Lo que decidiste no gastar.",
    icon: ShieldCheck,
  },
  {
    href: "/mindful",
    title: "Compra consciente",
    description: "Una pausa opcional antes de comprar.",
    icon: Lightbulb,
  },
  {
    href: "/period",
    title: "Período del balance",
    description: "El día desde el que cuenta tu balance.",
    icon: CalendarRange,
  },
  {
    href: "/piggy",
    title: "Alcancía",
    description: "Aparta dinero real en una cuenta.",
    icon: PiggyBank,
  },
  {
    href: "/closings",
    title: "Historial de cierres",
    description: "El balance de cada período.",
    icon: History,
  },
  {
    href: "/faq",
    title: "Preguntas frecuentes",
    description: "Cómo funciona Yupi!, en pocas líneas.",
    icon: CircleHelp,
  },
  {
    href: "/glossary",
    title: "Glosario",
    description: "Qué significa cada palabra.",
    icon: BookOpen,
  },
];
