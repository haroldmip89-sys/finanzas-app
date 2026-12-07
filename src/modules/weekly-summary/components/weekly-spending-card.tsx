import { InfoTip } from "@/components/shared/info-tip";
import { Button } from "@/components/ui/button";
import { DashboardSection } from "@/components/shared/dashboard-section";
import { formatPen } from "@/lib/money";

import { WEEKLY_TEXTS } from "../constants/weekly";
import type { WeeklySummary } from "../types/weekly.types";
import { weekdayLabels } from "../weekly-math";
import { describeWeekChange, formatPercent, signedPen } from "../weekly-text";
import { WeeklyDaysChart } from "./weekly-days-chart";

/** Spending of the week against the week before, the net result and the day-by-day bars. */
type WeeklySpendingCardProps = {
  summary: WeeklySummary;
  /** Goes back to the week in course; given only while a past week is shown. */
  onThisWeek?: () => void;
};

export function WeeklySpendingCard({ summary, onThisWeek }: WeeklySpendingCardProps) {
  const labels = weekdayLabels(summary.days);
  const description = `Gasto por día de la semana: ${summary.currentDaily
    .map((cents, i) => `${labels[i]} ${formatPen(cents)}`)
    .join(", ")}.`;

  return (
    <DashboardSection
      title={WEEKLY_TEXTS.spentTitle}
      aside={
        onThisWeek && (
          <Button type="button" variant="ghost" size="sm" onClick={onThisWeek}>
            {WEEKLY_TEXTS.thisWeekButton}
          </Button>
        )
      }
    >
      <div>
        <p className="text-[32px] leading-9 font-extrabold tracking-tight">{formatPen(summary.currentCents)}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {describeWeekChange(summary.diffCents, summary.previousCents, summary.currentCents)}{" "}
          <span className="whitespace-nowrap">({formatPercent(summary.pct)})</span>
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="min-w-0 rounded-2xl bg-background p-3">
          <dt className="text-[13px] font-semibold text-muted-foreground">{WEEKLY_TEXTS.incomeLabel}</dt>
          <dd className="truncate font-bold">{formatPen(summary.incomeCents)}</dd>
        </div>
        <div className="min-w-0 rounded-2xl bg-background p-3">
          <dt className="flex items-center gap-1 text-[13px] font-semibold text-muted-foreground">
            {WEEKLY_TEXTS.netLabel}
            <InfoTip label={WEEKLY_TEXTS.netInfoLabel} text={WEEKLY_TEXTS.netNote} />
          </dt>
          <dd className="truncate font-bold">{signedPen(summary.netCents)}</dd>
        </div>
      </dl>

      <div className="space-y-2">
        <h3 className="text-[15px] font-semibold">{WEEKLY_TEXTS.daysTitle}</h3>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-3 shrink-0 rounded-sm bg-chart-1" />
            {WEEKLY_TEXTS.currentLabel}
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-3 shrink-0 rounded-sm bg-muted-foreground/40" />
            {WEEKLY_TEXTS.previousLabel}
          </li>
        </ul>
        <WeeklyDaysChart current={summary.currentDaily} previous={summary.previousDaily} description={description} />

        <details className="text-sm">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary">
            {WEEKLY_TEXTS.dataTableLabel}
          </summary>
          <table className="w-full text-left">
            <thead>
              <tr className="text-[13px] text-muted-foreground">
                <th scope="col" className="py-1 font-semibold">Día</th>
                <th scope="col" className="py-1 text-right font-semibold">{WEEKLY_TEXTS.currentLabel}</th>
                <th scope="col" className="py-1 text-right font-semibold">{WEEKLY_TEXTS.previousLabel}</th>
              </tr>
            </thead>
            <tbody>
              {summary.currentDaily.map((cents, i) => (
                <tr key={labels[i]} className="border-t border-border">
                  <th scope="row" className="py-1.5 font-medium">{labels[i]}</th>
                  <td className="py-1.5 text-right tabular-nums">{formatPen(cents)}</td>
                  <td className="py-1.5 text-right tabular-nums">{formatPen(summary.previousDaily[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
    </DashboardSection>
  );
}
