import { formatPen } from "@/lib/money";

/** One neutral sentence comparing the spending with the week before. Never blames. */
export function describeWeekChange(diffCents: number, previousCents: number, currentCents: number): string {
  if (previousCents === 0 && currentCents === 0) return "Sin gastos esta semana ni en la anterior.";
  if (diffCents === 0) return "Gastaste lo mismo que la semana anterior.";
  const amount = formatPen(Math.abs(diffCents));
  return diffCents < 0
    ? `Gastaste ${amount} menos que la semana anterior.`
    : `Gastaste ${amount} más que la semana anterior.`;
}

/** "−12 %", "+8 %" or "—" when there is nothing to compare with. */
export function formatPercent(pct: number | null): string {
  if (pct === null) return "—";
  if (pct === 0) return "0 %";
  return `${pct < 0 ? "−" : "+"}${Math.abs(pct)} %`;
}

export function signedPen(cents: number): string {
  return cents < 0 ? `−${formatPen(-cents)}` : formatPen(cents);
}
