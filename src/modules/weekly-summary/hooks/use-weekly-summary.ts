"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { unwrapResult } from "@/lib/action-result";
import { transactionsKey } from "@/modules/transactions/hooks/use-transactions";

import { weeklySummaryAction } from "../actions/weekly.actions";

/** Under the transactions key: saving, editing or deleting one refreshes it. */
export function useWeeklySummary(weekStart: string) {
  return useQuery({
    queryKey: [...transactionsKey, "weekly", weekStart],
    queryFn: async () => unwrapResult(await weeklySummaryAction(weekStart)),
    // Keep the previous week on screen while the next one loads.
    placeholderData: keepPreviousData,
  });
}
