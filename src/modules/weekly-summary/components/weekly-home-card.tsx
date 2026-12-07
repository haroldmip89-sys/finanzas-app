"use client";

import Link from "next/link";

import { ErrorMessage } from "@/components/shared/error-message";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatPen } from "@/lib/money";
import { todayInLima, weekStartOf } from "@/lib/dates";
import { DashboardSection, SectionSkeleton } from "@/components/shared/dashboard-section";

import { WEEKLY_TEXTS } from "../constants/weekly";
import { useWeeklySummary } from "../hooks/use-weekly-summary";
import { describeWeekChange } from "../weekly-text";

/** Inicio: what you spent this week and how it compares, with a link to the full summary. */
export function WeeklyHomeCard() {
  const query = useWeeklySummary(weekStartOf(todayInLima()));

  if (query.isPending) return <SectionSkeleton title={WEEKLY_TEXTS.homeCardTitle} />;
  if (query.isError) {
    return <ErrorMessage message={WEEKLY_TEXTS.loadError} onRetry={() => query.refetch()} />;
  }

  const { currentCents, previousCents, diffCents } = query.data;

  return (
    <DashboardSection title={WEEKLY_TEXTS.homeCardTitle}>
      <p className="text-[22px] leading-7 font-bold">{formatPen(currentCents)}</p>
      <p className="text-sm text-muted-foreground">{describeWeekChange(diffCents, previousCents, currentCents)}</p>
      <Link href="/weekly" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
        {WEEKLY_TEXTS.homeCardLink}
      </Link>
    </DashboardSection>
  );
}
