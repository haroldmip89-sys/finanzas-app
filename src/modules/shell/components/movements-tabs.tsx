import { SectionTabs } from "./section-tabs";

const TABS = [
  { href: "/transactions", label: "Transacciones" },
  { href: "/transfers", label: "Transferencias" },
];

/** Tab strip shared by the transactions and transfers pages. */
export function MovementsTabs() {
  return <SectionTabs label="Movimientos" tabs={TABS} />;
}
