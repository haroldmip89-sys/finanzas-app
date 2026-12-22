"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrapResult } from "@/lib/action-result";
import { piggyKey } from "@/lib/query-keys";

import {
  addContributionAction,
  archiveGoalAction,
  createGoalAction,
  deleteContributionAction,
  deleteGoalAction,
  unarchiveGoalAction,
  updateContributionAction,
  updateGoalAction,
} from "../actions/goals.actions";
import type { ContributionInput, GoalInput } from "../schemas/goal.schema";
import { goalsKey } from "./use-goals";

function useInvalidateGoals() {
  const client = useQueryClient();
  // What goals hold from the piggy bank changes its free part, so it is refreshed too.
  return () => Promise.all([client.invalidateQueries({ queryKey: goalsKey }), client.invalidateQueries({ queryKey: piggyKey })]);
}

export function useSaveGoal() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: GoalInput }) =>
      unwrapResult(id ? await updateGoalAction(id, input) : await createGoalAction(input)),
    onSuccess: invalidate,
  });
}

export function useArchiveGoal() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async ({ id, archived }: { id: string; archived: boolean }) =>
      unwrapResult(archived ? await unarchiveGoalAction(id) : await archiveGoalAction(id)),
    onSuccess: invalidate,
  });
}

export function useDeleteGoal() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async (id: string) => unwrapResult(await deleteGoalAction(id)),
    onSuccess: invalidate,
  });
}

export function useSaveContribution() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async ({
      goalId,
      id,
      input,
    }: {
      goalId: string;
      id?: string;
      input: ContributionInput;
    }) =>
      unwrapResult(
        id
          ? await updateContributionAction(id, input)
          : await addContributionAction(goalId, input),
      ),
    onSuccess: invalidate,
  });
}

export function useDeleteContribution() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async (id: string) => unwrapResult(await deleteContributionAction(id)),
    onSuccess: invalidate,
  });
}
