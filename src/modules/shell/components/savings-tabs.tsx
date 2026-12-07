import { SectionTabs } from "./section-tabs";

const TABS = [
  { href: "/accounts", label: "Cuentas" },
  { href: "/budgets", label: "Presupuestos" },
  { href: "/goals", label: "Metas" },
];

/** Tab strip shared by the accounts, budgets and goals pages (the "Ahorros" destination). */
export function SavingsTabs() {
  return <SectionTabs label="Ahorros" tabs={TABS} />;
}
