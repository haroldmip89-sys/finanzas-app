import type { ClosingItem } from "./types/closing.types";

export type ClosingsSummary = {
  positiveCents: number;
  reservedCents: number;
  unreservedCents: number;
  deficitCount: number;
};

/** Totals of the history. Closings that were undone do not count: they are only kept for the record. */
export function summarizeClosings(items: ClosingItem[]): ClosingsSummary {
  const active = items.filter((item) => item.revertedAt === null);
  return {
    positiveCents: active.reduce((sum, i) => sum + Math.max(i.balanceCents, 0), 0),
    reservedCents: active.reduce((sum, i) => sum + i.reservedCents, 0),
    unreservedCents: active.reduce((sum, i) => sum + i.unreservedCents, 0),
    deficitCount: active.filter((i) => i.balanceCents < 0).length,
  };
}
