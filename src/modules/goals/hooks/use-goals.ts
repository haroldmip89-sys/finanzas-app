"use client";

import { useQuery } from "@tanstack/react-query";

import { unwrapResult } from "@/lib/action-result";
import { goalsKey } from "@/lib/query-keys";

import { listContributionsAction, listGoalsAction } from "../actions/goals.actions";

export { goalsKey };

export function useGoals() {
  return useQuery({
    queryKey: [...goalsKey, "list"],
    queryFn: async () => unwrapResult(await listGoalsAction()),
  });
}

/** History of one goal; only fetched while its detail is open. */
export function useGoalContributions(goalId: string | undefined) {
  return useQuery({
    queryKey: [...goalsKey, "contributions", goalId],
    queryFn: async () => unwrapResult(await listContributionsAction(goalId)),
    enabled: Boolean(goalId),
  });
}
