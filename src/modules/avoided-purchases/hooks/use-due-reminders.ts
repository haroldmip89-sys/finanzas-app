"use client";

import { useQuery } from "@tanstack/react-query";

import { unwrapResult } from "@/lib/action-result";

import { DUE_REMINDERS_REFETCH_MS } from "../constants/avoided-limits";
import { listDueRemindersAction } from "../actions/avoided.actions";
import { avoidedKey } from "./use-avoided";

/** Postponed purchases whose pause is over. Checked again every minute while the app is open. */
export function useDueReminders(enabled = true) {
  return useQuery({
    queryKey: [...avoidedKey, "due"],
    queryFn: async () => unwrapResult(await listDueRemindersAction()),
    refetchInterval: DUE_REMINDERS_REFETCH_MS,
    enabled,
  });
}
