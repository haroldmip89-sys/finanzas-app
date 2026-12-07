import { SectionTabs } from "./section-tabs";

const TABS = [
  { href: "/dashboard", label: "Inicio" },
  { href: "/weekly", label: "Resumen semanal" },
];

/** Tab strip shared by the dashboard and the weekly summary (the "Inicio" destination). */
export function HomeTabs() {
  return <SectionTabs label="Inicio" tabs={TABS} />;
}
