"use client";

import { ErrorMessage } from "@/components/shared/error-message";
import { Skeleton } from "@/components/ui/skeleton";

import { SUMMARY_LABELS } from "../constants/transactions-summary";
import { usePeriodBalance } from "../hooks/use-period-balance";
import { TransactionsSummary } from "./transactions-summary";

/** The "Balance del período" card of Movimientos, fed with the person's own period. */
export function PeriodBalanceCard() {
  const b = usePeriodBalance();

  if (b.isLoading) return <Skeleton aria-label={SUMMARY_LABELS.section} className="h-[200px] rounded-3xl" />;
  if (b.isError || !b.totals) {
    return <ErrorMessage message="No pudimos cargar tu balance. Tus datos están a salvo." onRetry={b.reload} />;
  }
  return <TransactionsSummary totals={b.totals} startDay={b.startDay} range={b.range} />;
}
