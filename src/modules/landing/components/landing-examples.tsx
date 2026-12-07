"use client";

import { useBalanceVisibility } from "@/hooks/use-balance-visibility";
import { periodRange } from "@/lib/dates";
import { AvailableMoneyPanel } from "@/modules/available-money/components/available-money-panel";
import { TransactionDayList } from "@/modules/transactions/components/transaction-day-list";
import { TransactionsSummary } from "@/modules/transactions/components/transactions-summary";
import { groupByDay } from "@/modules/transactions/transactions-grouping";

import { LANDING_TEXTS } from "../constants/landing";
import {
  exampleAvailableMoney,
  exampleBudgetAllocation,
  exampleMovements,
  exampleTotals,
} from "../landing-example";

/** The two main cards of the app (money available, balance with its movements) with example figures. */
export function LandingExamples() {
  const { hidden, toggle } = useBalanceVisibility();
  const money = exampleAvailableMoney();
  const movements = exampleMovements();

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-10">
      <section aria-labelledby="landing-money-title" className="fx-scroll-reveal space-y-4">
        <div className="space-y-1 text-center">
          <h2 id="landing-money-title" className="text-xl font-bold md:text-2xl">
            {LANDING_TEXTS.moneyTitle}
          </h2>
          <p className="text-[13px] text-muted-foreground">{LANDING_TEXTS.exampleNote}</p>
        </div>
        <div className="mx-auto max-w-md">
          <AvailableMoneyPanel
            money={money}
            allocation={exampleBudgetAllocation(money)}
            hidden={hidden}
            onToggleHidden={toggle}
          />
        </div>
      </section>

      <section aria-labelledby="landing-balance-title" className="fx-scroll-reveal space-y-4">
        <div className="space-y-1 text-center">
          <h2 id="landing-balance-title" className="text-xl font-bold md:text-2xl">
            {LANDING_TEXTS.balanceTitle}
          </h2>
          <p className="text-[13px] text-muted-foreground">{LANDING_TEXTS.exampleNote}</p>
        </div>
        <div className="mx-auto max-w-md space-y-5">
          <TransactionsSummary totals={exampleTotals(movements)} startDay={1} range={periodRange(1)} />
          <TransactionDayList groups={groupByDay(movements)} />
        </div>
      </section>
    </div>
  );
}
