"use client";

import { CalendarDays } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorMessage } from "@/components/shared/error-message";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage } from "@/lib/action-result";

import { WEEKLY_TEXTS } from "../constants/weekly";
import { useWeekSelector } from "../hooks/use-week-selector";
import { useWeeklySummary } from "../hooks/use-weekly-summary";
import type { WeeklySummary } from "../types/weekly.types";
import { WeekSwitcher } from "./week-switcher";
import { WeeklyAvoided } from "./weekly-avoided";
import { WeeklyCategories } from "./weekly-categories";
import { WeeklySpendingCard } from "./weekly-spending-card";

function isEmptyWeek(s: WeeklySummary): boolean {
  return (
    s.currentCents === 0 &&
    s.previousCents === 0 &&
    s.incomeCents === 0 &&
    s.avoided.count === 0 &&
    s.avoided.postponedCount === 0
  );
}

/** How the week went: spending against the week before, categories and avoided purchases. */
export function WeeklyPage() {
  const week = useWeekSelector();
  const query = useWeeklySummary(week.weekStart);

  return (
    <div className="space-y-6">
      <PageHeader title={WEEKLY_TEXTS.title} description={WEEKLY_TEXTS.description} />

      <WeekSwitcher
        rangeLabel={week.rangeLabel}
        isCurrentWeek={week.isCurrentWeek}
        onPrevious={week.previousWeek}
        onNext={week.nextWeek}
      />

      {query.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-[260px] rounded-[20px]" />
          <Skeleton className="h-[140px] rounded-[20px]" />
        </div>
      ) : query.isError ? (
        <ErrorMessage message={errorMessage(query.error) || WEEKLY_TEXTS.loadError} onRetry={() => query.refetch()} />
      ) : isEmptyWeek(query.data) ? (
        <EmptyState icon={CalendarDays} title={WEEKLY_TEXTS.emptyTitle} description={WEEKLY_TEXTS.emptyDescription} />
      ) : (
        <div className="space-y-4" aria-busy={query.isFetching}>
          <WeeklySpendingCard
            summary={query.data}
            onThisWeek={week.isCurrentWeek ? undefined : week.goToThisWeek}
          />
          <WeeklyCategories categories={query.data.categories} />
          <WeeklyAvoided avoided={query.data.avoided} />
        </div>
      )}
    </div>
  );
}
