import { SectionTabs } from "./section-tabs";

const TABS = [
  { href: "/transactions", label: "Transacciones" },
  { href: "/transfers", label: "Transferencias" },
  { href: "/closings", label: "Cierres" },
];

/** Tab strip shared by the transactions, transfers and closings pages. */
export function MovementsTabs() {
  return <SectionTabs label="Movimientos" tabs={TABS} />;
}
