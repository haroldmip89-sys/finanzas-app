import { CalendarDays, Compass, Lightbulb, ShieldCheck, Tags, type LucideIcon } from "lucide-react";

export type SettingsItem = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

// Future settings (reserves, planning period, mindful purchase) are added here.
export const settingsItems: SettingsItem[] = [
  {
    href: "/weekly",
    title: "Resumen semanal",
    description: "Cómo te fue esta semana.",
    icon: CalendarDays,
  },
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
];
