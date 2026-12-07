"use client";

import { ChevronDown, Info } from "lucide-react";
import { useState } from "react";

import { BalanceVisibilityToggle } from "@/components/shared/balance-visibility-toggle";
import { InfoTip } from "@/components/shared/info-tip";
import { Mascot } from "@/components/shared/mascot";
import { HIDDEN_BALANCE_ANNOUNCEMENT, MASKED_AMOUNT } from "@/lib/balance-privacy";
import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import { cn } from "@/lib/utils";

import type { AvailableMoney } from "../available-money";
import type { BudgetAllocation } from "../budget-allocation";
import { BUDGET_LINE_LABEL, UNASSIGNED_LINE_LABEL } from "../constants/budget-line";
import { ESTIMATE_LABEL, ESTIMATE_NOTE } from "../constants/estimate-note";
import { MONEY_MASCOT_SIZE } from "../constants/money-mascot";

function signedPen(cents: number): string {
  return cents < 0 ? `−${formatPen(-cents)}` : formatPen(cents);
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-3", strong && "font-bold")}>
      <span className={cn(!strong && "text-muted-foreground")}>{label}</span>
      <span className={cn(!strong && "font-semibold")}>{value}</span>
    </div>
  );
}

type AvailableMoneyPanelProps = {
  money: AvailableMoney;
  /** The budgets of the month; null until they are known (then no per-day or budget line is shown). */
  allocation: BudgetAllocation | null;
  hidden: boolean;
  onToggleHidden: () => void;
};

/**
 * The "Dinero disponible" card, drawn from figures already worked out. The app
 * feeds it with the real accounts and budgets, and the welcome page with example
 * ones, so both show exactly the same card.
 */
export function AvailableMoneyPanel({ money, allocation, hidden, onToggleHidden }: AvailableMoneyPanelProps) {
  const [open, setOpen] = useState(false);
  const negative = money.availableCents < 0;
  // Every amount of the card goes through here, so hiding the balance hides them all.
  const show = (amount: string) => (hidden ? MASKED_AMOUNT : amount);

  return (
    <section aria-label="Dinero disponible" className="fx-card rounded-3xl border border-border bg-gradient-to-br from-surface-money-from to-surface-money-to p-5 text-card-foreground select-none">
      <div className="flex items-center gap-2.5">
        <h2 className="min-w-0 truncate text-[15px] font-semibold text-muted-foreground">Dinero disponible</h2>
        <InfoTip
          label={`Más información sobre ${ESTIMATE_LABEL}`}
          text={ESTIMATE_NOTE}
          className="h-6 rounded-full border border-dashed border-info px-2.5 text-xs font-semibold text-info hover:text-info"
        >
          <Info aria-hidden="true" className="size-3.5" />
          {ESTIMATE_LABEL}
        </InfoTip>
        <BalanceVisibilityToggle hidden={hidden} onToggle={onToggleHidden} className="-my-2 ml-auto" />
      </div>

      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="min-w-0 text-[34px] leading-10 font-extrabold tracking-tight break-words md:text-5xl md:leading-[52px]">
          <span aria-label={hidden ? HIDDEN_BALANCE_ANNOUNCEMENT : undefined}>
            {show(signedPen(money.availableCents))}
          </span>
        </p>
        <Mascot pose="cool" size={MONEY_MASCOT_SIZE} />
      </div>

      {negative ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Tu deuda de tarjetas supera tu dinero líquido.
        </p>
      ) : allocation?.hasBudgets ? (
        // With a budget, the budget is what the card shows; "unassigned" only appears without one.
        <p className="mt-2 text-sm text-muted-foreground">
          {BUDGET_LINE_LABEL}{" "}
          <span className="font-semibold text-foreground">{show(formatPen(allocation.pendingCents))}</span>
        </p>
      ) : allocation !== null && money.perDayCents !== null ? (
        <p className="mt-2 text-sm text-muted-foreground">
          {UNASSIGNED_LINE_LABEL} · promedio diario estimado hasta el {formatDate(money.periodEnd)}:{" "}
          <span className="font-semibold text-foreground">≈ {show(formatPen(money.perDayCents))}</span> (orientativo)
        </p>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">Hasta el {formatDate(money.periodEnd)}</p>
      )}

      <button
        type="button"
        aria-expanded={open}
        aria-controls="available-money-detail"
        onClick={() => setOpen((v) => !v)}
        className="mt-3 flex min-h-11 items-center gap-1.5 rounded-xl text-sm font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        ¿Cómo se calculó?
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 transition-transform motion-reduce:transition-none", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          id="available-money-detail"
          className="mt-1 space-y-2.5 rounded-2xl bg-background p-4 text-sm"
        >
          <Row label="Saldo en cuentas" value={show(formatPen(money.liquidCents))} />
          {money.reservedCents > 0 && (
            <Row label="Reservado" value={show(`−${formatPen(money.reservedCents)}`)} />
          )}
          {money.cardDebtCents > 0 && (
            <Row label="Deuda de tarjetas" value={show(`−${formatPen(money.cardDebtCents)}`)} />
          )}
          <div className="h-px bg-border" />
          <Row label="Disponible" value={show(signedPen(money.availableCents))} strong />
          {allocation?.hasBudgets && !negative && (
            <>
              <Row label="Pendiente en presupuestos" value={show(`−${formatPen(allocation.pendingCents)}`)} />
              <div className="h-px bg-border" />
              <Row label="Sin asignar" value={show(signedPen(allocation.unassignedCents))} strong />
            </>
          )}
        </div>
      )}
    </section>
  );
}
