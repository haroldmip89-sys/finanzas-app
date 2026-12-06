"use client";

import { useState } from "react";
import { toast } from "sonner";

import { errorMessage } from "@/lib/action-result";

import type { GoalContribution, GoalItem } from "../types/goal.types";
import { useGoalContributions, useGoals } from "./use-goals";
import { useArchiveGoal, useDeleteContribution, useDeleteGoal } from "./use-goals-mutations";

type GoalFormState = { mode: "closed" } | { mode: "create" } | { mode: "edit"; goal: GoalItem };
type ContributionFormState =
  | { mode: "closed" }
  | { mode: "create"; goal: GoalItem }
  | { mode: "edit"; goal: GoalItem; contribution: GoalContribution };

const EMPTY_TOTALS = { activeCount: 0, achievedCount: 0, progressCents: 0 };

/** All UI state and handlers of the goals page. */
export function useGoalsManager() {
  const [showArchived, setShowArchived] = useState(false);
  const [goalForm, setGoalForm] = useState<GoalFormState>({ mode: "closed" });
  const [contributionForm, setContributionForm] = useState<ContributionFormState>({ mode: "closed" });
  const [detailId, setDetailId] = useState<string | null>(null);
  const [goalToDelete, setGoalToDelete] = useState<GoalItem | null>(null);
  const [contributionToDelete, setContributionToDelete] = useState<GoalContribution | null>(null);

  const query = useGoals();
  const archive = useArchiveGoal();
  const removeGoal = useDeleteGoal();
  const removeContribution = useDeleteContribution();

  const all = query.data?.items ?? [];
  const items = showArchived ? all : all.filter((g) => g.status !== "archived");
  // The detail is read from the list, so it refreshes after every change.
  const detail = all.find((g) => g.id === detailId) ?? null;
  const history = useGoalContributions(detail?.id);

  return {
    items,
    totals: query.data?.totals ?? EMPTY_TOTALS,
    hasGoals: all.length > 0,
    isLoading: query.isPending,
    loadError: query.isError ? errorMessage(query.error) : undefined,
    reload: () => query.refetch(),
    showArchived,
    setShowArchived,

    goalForm,
    openCreate: () => setGoalForm({ mode: "create" }),
    openEdit: (goal: GoalItem) => {
      setDetailId(null);
      setGoalForm({ mode: "edit", goal });
    },
    closeGoalForm: () => setGoalForm({ mode: "closed" }),

    contributionForm,
    openContribute: (goal: GoalItem) => {
      setDetailId(null);
      setContributionForm({ mode: "create", goal });
    },
    openEditContribution: (goal: GoalItem, contribution: GoalContribution) => {
      setDetailId(null);
      setContributionForm({ mode: "edit", goal, contribution });
    },
    closeContributionForm: () => setContributionForm({ mode: "closed" }),

    detail,
    history: history.data ?? [],
    isLoadingHistory: history.isPending && Boolean(detail),
    historyError: history.isError ? errorMessage(history.error) : undefined,
    openDetail: (goal: GoalItem) => setDetailId(goal.id),
    closeDetail: () => setDetailId(null),

    toggleArchived: (goal: GoalItem) => {
      const archived = goal.status === "archived";
      archive.mutate(
        { id: goal.id, archived },
        {
          onSuccess: () => {
            setDetailId(null);
            toast.success(archived ? "Meta desarchivada" : "Meta archivada");
          },
        },
      );
    },
    archiveError: archive.isError ? errorMessage(archive.error) : undefined,

    goalToDelete,
    askDeleteGoal: (goal: GoalItem) => {
      removeGoal.reset();
      setDetailId(null);
      setGoalToDelete(goal);
    },
    cancelDeleteGoal: () => setGoalToDelete(null),
    confirmDeleteGoal: () => {
      if (!goalToDelete) return;
      removeGoal.mutate(goalToDelete.id, {
        onSuccess: () => {
          setGoalToDelete(null);
          toast.success("Meta eliminada");
        },
      });
    },
    isDeletingGoal: removeGoal.isPending,
    deleteGoalError: removeGoal.isError ? errorMessage(removeGoal.error) : undefined,

    contributionToDelete,
    askDeleteContribution: (contribution: GoalContribution) => {
      removeContribution.reset();
      setDetailId(null);
      setContributionToDelete(contribution);
    },
    cancelDeleteContribution: () => setContributionToDelete(null),
    confirmDeleteContribution: () => {
      if (!contributionToDelete) return;
      removeContribution.mutate(contributionToDelete.id, {
        onSuccess: () => {
          setContributionToDelete(null);
          toast.success("Movimiento eliminado");
        },
      });
    },
    isDeletingContribution: removeContribution.isPending,
    deleteContributionError: removeContribution.isError ? errorMessage(removeContribution.error) : undefined,
  };
}
