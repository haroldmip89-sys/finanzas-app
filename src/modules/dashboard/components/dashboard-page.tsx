import { ReminderCard } from "@/modules/mindful-purchase/components/reminder-card";
import { AvoidedSummaryCard } from "@/modules/avoided-purchases/components/avoided-summary-card";
import { AvailableMoneyCard } from "@/modules/available-money/components/available-money-card";
import { PendingClosingCard } from "@/modules/closings/components/pending-closing-card";
import { GetStartedCard } from "@/modules/getting-started/components/get-started-card";
import { QuickActions } from "@/modules/quick-add/components/quick-actions";
import { WeeklyHomeCard } from "@/modules/weekly-summary/components/weekly-home-card";

import { BudgetSummary } from "./budget-summary";
import { DebtSummary } from "./debt-summary";
import { RecentMovements } from "./recent-movements";
import { SpendingSummary } from "./spending-summary";
import { SpendingTrend } from "./spending-trend";

/** Inicio: what you can spend, what you spent, your limits and your latest movements. */
export function DashboardPage() {
  return (
    <div className="fx-stagger space-y-4">
      <GetStartedCard />
      <AvailableMoneyCard />
      <ReminderCard />
      <PendingClosingCard />
      <QuickActions />
      <div className="grid gap-4 lg:grid-cols-2">
        <SpendingSummary />
        <div className="grid min-w-0 content-start gap-4">
          <DebtSummary />
          <BudgetSummary />
        </div>
      </div>
      <SpendingTrend />
      <WeeklyHomeCard />
      <AvoidedSummaryCard />
      <RecentMovements />
    </div>
  );
}
