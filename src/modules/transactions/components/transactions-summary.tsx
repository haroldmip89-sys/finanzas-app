import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

import { InfoTip } from "@/components/shared/info-tip";
import { formatPen } from "@/lib/money";
import { cn } from "@/lib/utils";

import { SUMMARY_LABELS } from "../constants/transactions-summary";
import type { TransactionTotals } from "../types/transaction.types";

function signedPen(cents: number): string {
  return cents < 0 ? `−${formatPen(-cents)}` : formatPen(cents);
}

function Flow({
  label,
  value,
  icon: Icon,
  tint,
}: {
  label: string;
  value: string;
  icon: typeof ArrowDownLeft;
  tint: string;
}) {
  return (
    <div className="min-w-0 px-4">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", tint)}>
          <Icon className="size-4" />
        </span>
        <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
      </div>
      <dd className="mt-1.5 text-base font-bold break-words">{value}</dd>
    </div>
  );
}

/** Balance of the period with its incomes and expenses, in one card. */
export function TransactionsSummary({ totals }: { totals: TransactionTotals }) {
  const balance = totals.incomeCents - totals.expenseCents;

  return (
    <section
      aria-label={SUMMARY_LABELS.section}
      className="fx-card rounded-3xl border border-border bg-gradient-to-br from-card to-muted p-5 text-card-foreground"
    >
      <div className="flex items-center gap-1">
        <p className="text-[13px] font-semibold text-muted-foreground">{SUMMARY_LABELS.balance}</p>
        <InfoTip label={SUMMARY_LABELS.adjustmentsInfoLabel} text={SUMMARY_LABELS.adjustmentsNote} />
      </div>
      <p className="mt-1 truncate text-[32px] leading-9 font-extrabold tracking-tight">{signedPen(balance)}</p>

      <dl className="mt-4 grid grid-cols-2 divide-x divide-border rounded-2xl bg-background/70 py-3">
        <Flow
          label={SUMMARY_LABELS.incomes}
          value={formatPen(totals.incomeCents)}
          icon={ArrowDownLeft}
          tint="bg-income/12 text-income dark:bg-income/15"
        />
        <Flow
          label={SUMMARY_LABELS.expenses}
          value={formatPen(totals.expenseCents)}
          icon={ArrowUpRight}
          tint="bg-expense/12 text-expense dark:bg-expense/15"
        />
      </dl>
    </section>
  );
}
