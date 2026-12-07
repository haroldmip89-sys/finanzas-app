"use client";

import { usePeriod } from "@/modules/period/hooks/use-period";

import { useTransactions } from "./use-transactions";

/**
 * Income and expense totals of the person's balance period. It does not depend on the
 * filters of the list: it always shows the period set in "Período del balance".
 */
export function usePeriodBalance() {
  const period = usePeriod();
  // One row is enough: the totals cover the whole period, whatever the page size.
  const query = useTransactions(
    { from: period.range.from, to: period.range.to, page: 1, pageSize: 1 },
    { enabled: period.isLoaded },
  );

  return {
    startDay: period.startDay,
    range: period.range,
    totals: query.data?.totals,
    isLoading: !period.isLoaded || query.isPending,
    isError: period.isError || query.isError,
    reload: () => {
      if (period.isError) period.refetch();
      if (query.isError) query.refetch();
    },
  };
}
