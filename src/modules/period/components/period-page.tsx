"use client";

import { ErrorMessage } from "@/components/shared/error-message";
import { EntitySelect } from "@/components/shared/entity-select";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SAVING_LABEL } from "@/lib/ui-texts";

import { PERIOD_DAY_OPTIONS, PERIOD_TEXTS, periodExample } from "../constants/period";
import { usePeriod } from "../hooks/use-period";
import { usePeriodForm } from "../hooks/use-period-form";

function PeriodForm({ initialDay }: { initialDay: number }) {
  const p = usePeriodForm(initialDay);

  return (
    <form
      noValidate
      className="max-w-xl space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void p.submit();
      }}
    >
      <FormField label={PERIOD_TEXTS.dayLabel} htmlFor="period-start-day" hint={PERIOD_TEXTS.dayHint}>
        <EntitySelect
          id="period-start-day"
          value={String(p.day)}
          options={PERIOD_DAY_OPTIONS}
          placeholder={PERIOD_TEXTS.dayLabel}
          onChange={(value) => p.setDay(Number(value))}
        />
      </FormField>

      <p aria-live="polite" className="rounded-2xl bg-card p-4 text-sm text-card-foreground">
        {periodExample(p.day)}
      </p>

      {p.submitError && <ErrorMessage message={p.submitError} />}

      <Button type="submit" disabled={p.isPending} className="w-full sm:w-auto">
        {p.isPending ? SAVING_LABEL : PERIOD_TEXTS.save}
      </Button>
    </form>
  );
}

/** Settings page where the person chooses the day the balance period starts on. */
export function PeriodPage() {
  const period = usePeriod();

  return (
    <div className="space-y-6">
      <PageHeader pose="rich" title={PERIOD_TEXTS.title} description={PERIOD_TEXTS.description} />
      {period.isError ? (
        <ErrorMessage message={PERIOD_TEXTS.loadError} onRetry={period.refetch} />
      ) : !period.isLoaded ? (
        <div className="max-w-xl space-y-4">
          <Skeleton className="h-16 rounded-2xl" />
          <Skeleton className="h-14 rounded-2xl" />
        </div>
      ) : (
        <PeriodForm initialDay={period.startDay} />
      )}
    </div>
  );
}
