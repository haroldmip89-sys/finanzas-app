"use client";

import { ChevronDown, Eye, EyeOff, Info } from "lucide-react";
import { useState } from "react";

import { ErrorMessage } from "@/components/shared/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { currentMonthKey, formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useAccounts } from "@/modules/accounts/hooks/use-accounts";
import { useBudgets } from "@/modules/budgets/hooks/use-budgets";

import { computeAvailableMoney } from "../available-money";
import { ESTIMATE_LABEL, ESTIMATE_NOTE } from "../constants/estimate-note";
import {
  HIDDEN_BALANCE_ANNOUNCEMENT,
  HIDE_BALANCE_LABEL,
  MASKED_AMOUNT,
  SHOW_BALANCE_LABEL,
} from "../constants/balance-privacy";
import { useBalanceVisibility } from "../hooks/use-balance-visibility";
import { computeBudgetAllocation } from "../budget-allocation";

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

/** The main figure of the app: what you can really spend until the end of the month. */
export function AvailableMoneyCard() {
  const accounts = useAccounts(false);
  const budgets = useBudgets(currentMonthKey());
  const [open, setOpen] = useState(false);
  const { hidden, toggle } = useBalanceVisibility();
  const [estimateOpen, setEstimateOpen] = useState(false);
  // Every amount of the card goes through here, so hiding the balance hides them all.
  const show = (amount: string) => (hidden ? MASKED_AMOUNT : amount);

  if (accounts.isPending) {
    return (
      <section aria-label="Dinero disponible" className="space-y-3 rounded-3xl border border-border bg-card p-5 select-none">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-11 w-56" />
        <Skeleton className="h-4 w-64" />
      </section>
    );
  }

  if (accounts.isError) {
    return (
      <ErrorMessage
        message="No pudimos calcular tu dinero disponible. Tus datos están a salvo."
        onRetry={() => accounts.refetch()}
      />
    );
  }

  const money = computeAvailableMoney(accounts.data);
  const negative = money.availableCents < 0;
  // Until the budgets are known there is no per-day or "unassigned" figure:
  // showing one without them could invite spending money that is earmarked.
  const allocation = budgets.data
    ? computeBudgetAllocation(money.availableCents, budgets.data.items)
    : null;
  const overAllocated = allocation !== null && allocation.hasBudgets && allocation.unassignedCents < 0;

  return (
    <section aria-label="Dinero disponible" className="rounded-3xl border border-border bg-card p-5 text-card-foreground select-none">
      <div className="flex items-center gap-2.5">
        <h2 className="min-w-0 truncate text-[15px] font-semibold text-muted-foreground">Dinero disponible</h2>
        <button
          type="button"
          aria-expanded={estimateOpen}
          aria-controls="estimate-note"
          onClick={() => setEstimateOpen((v) => !v)}
          className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full border border-dashed border-info px-2.5 text-xs font-semibold text-info outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Info aria-hidden="true" className="size-3.5" />
          {ESTIMATE_LABEL}
        </button>
        <button
          type="button"
          aria-label={hidden ? SHOW_BALANCE_LABEL : HIDE_BALANCE_LABEL}
          onClick={toggle}
          className="-my-2 ml-auto flex size-11 items-center justify-center rounded-xl text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          {hidden ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
        </button>
      </div>

      {estimateOpen && (
        <p id="estimate-note" role="note" className="mt-2 rounded-xl bg-background p-3 text-[13px] text-muted-foreground">
          {ESTIMATE_NOTE}
        </p>
      )}

      <p className="mt-2 text-[40px] leading-[44px] font-extrabold tracking-tight md:text-5xl md:leading-[52px]">
        <span aria-label={hidden ? HIDDEN_BALANCE_ANNOUNCEMENT : undefined}>
          {show(signedPen(money.availableCents))}
        </span>
      </p>

      {negative ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Tu deuda de tarjetas supera tu dinero líquido.
        </p>
      ) : allocation?.hasBudgets ? (
        <p className="mt-2 text-sm text-muted-foreground">
          {overAllocated ? (
            <>
              Tus presupuestos pendientes superan tu dinero disponible en{" "}
              <span className="font-semibold text-foreground">{show(formatPen(-allocation.unassignedCents))}</span>.
            </>
          ) : (
            <>
              Sin asignar a presupuestos{" "}
              <span className="font-semibold text-foreground">{show(formatPen(allocation.unassignedCents))}</span>
            </>
          )}
        </p>
      ) : allocation !== null && money.perDayCents !== null ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Sin presupuestos este mes · promedio diario estimado hasta el {formatDate(money.periodEnd)}:{" "}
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
