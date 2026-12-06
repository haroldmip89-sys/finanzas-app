"use client";

import { toast } from "sonner";

import { useZodForm } from "@/hooks/use-zod-form";
import { ActionFailure, errorMessage } from "@/lib/action-result";
import { todayInLima } from "@/lib/dates";
import { centsToPen } from "@/lib/money";

import { goalFormSchema, toGoalInput, type GoalFormValues } from "../schemas/goal.schema";
import type { GoalItem } from "../types/goal.types";
import { useSaveGoal } from "./use-goals-mutations";

type Options = {
  /** Goal being edited; without it a new one is created. */
  goal?: GoalItem;
  onSuccess: () => void;
};

function defaultsFor(goal?: GoalItem): GoalFormValues {
  return {
    name: goal?.name ?? "",
    target: goal ? centsToPen(goal.targetCents) : "",
    targetDate: goal?.targetDate ?? "",
    note: goal?.note ?? "",
  };
}

export function useGoalForm({ goal, onSuccess }: Options) {
  const save = useSaveGoal();
  const { form, applyServerError, submitError } = useZodForm(goalFormSchema, defaultsFor(goal));

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await save.mutateAsync({ id: goal?.id, input: toGoalInput(values) });
    } catch (error) {
      applyServerError({
        message: errorMessage(error),
        fieldErrors: error instanceof ActionFailure ? error.fieldErrors : undefined,
      });
      return;
    }

    toast.success(goal ? "Meta actualizada" : "Meta creada");
    onSuccess();
  });

  return {
    form,
    onSubmit,
    submitError,
    isPending: save.isPending,
    isEditing: Boolean(goal),
    // A new target date cannot be in the past.
    minDate: goal?.targetDate && goal.targetDate < todayInLima() ? goal.targetDate : todayInLima(),
  };
}
