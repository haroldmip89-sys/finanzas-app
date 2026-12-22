"use client";

import { ErrorMessage } from "@/components/shared/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { useBalanceVisibility } from "@/hooks/use-balance-visibility";
import { currentMonthKey } from "@/lib/dates";
import { useAccounts } from "@/modules/accounts/hooks/use-accounts";
import { useBudgets } from "@/modules/budgets/hooks/use-budgets";
import { useVirtualBalance } from "@/modules/piggy/hooks/use-piggy";

import { computeAvailableMoney } from "../available-money";
import { computeBudgetAllocation } from "../budget-allocation";
import { AvailableMoneyPanel } from "./available-money-panel";

/** The main figure of the app: what you can really spend until the end of the month. */
export function AvailableMoneyCard() {
  const accounts = useAccounts(false);
  const budgets = useBudgets(currentMonthKey());
  const { hidden, toggle } = useBalanceVisibility();
  const virtualReservedCents = useVirtualBalance();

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

  const money = computeAvailableMoney(accounts.data, new Date(), virtualReservedCents);
  // Until the budgets are known there is no per-day or "unassigned" figure:
  // showing one without them could invite spending money that is earmarked.
  const allocation = budgets.data
    ? computeBudgetAllocation(money.availableCents, budgets.data.items)
    : null;

  return <AvailableMoneyPanel money={money} allocation={allocation} hidden={hidden} onToggleHidden={toggle} />;
}
