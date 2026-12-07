"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { unwrapResult } from "@/lib/action-result";
import { periodRange } from "@/lib/dates";

import { getPeriodSettingsAction, savePeriodSettingsAction } from "../actions/period.actions";
import { DEFAULT_PERIOD_START_DAY } from "../constants/period";
import type { PeriodSettings } from "../schemas/period.schema";

export const periodKey = ["period-settings"] as const;

/** The day the balance period starts on and the period it gives today. */
export function usePeriod() {
  const query = useQuery({
    queryKey: periodKey,
    queryFn: async () => unwrapResult(await getPeriodSettingsAction()),
  });
  const startDay = query.data?.startDay ?? DEFAULT_PERIOD_START_DAY;

  return {
    startDay,
    range: periodRange(startDay),
    isLoaded: query.isSuccess,
    isError: query.isError,
    refetch: () => query.refetch(),
  };
}

export function useSavePeriod() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: PeriodSettings) => unwrapResult(await savePeriodSettingsAction(input)),
    onSuccess: (data) => client.setQueryData(periodKey, data),
  });
}
