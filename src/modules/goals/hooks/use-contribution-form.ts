"use client";

import { toast } from "sonner";

import { useZodForm } from "@/hooks/use-zod-form";
import { ActionFailure, errorMessage } from "@/lib/action-result";
import { todayInLima } from "@/lib/dates";
import { centsToPen, formatPen, penToCents } from "@/lib/money";

import {
  contributionFormSchema,
  toContributionInput,
  type ContributionFormValues,
} from "../schemas/goal.schema";
import type { GoalContribution } from "../types/goal.types";
import { useSaveContribution } from "./use-goals-mutations";

type Options = {
  goalId: string;
  /** Movement being edited; without it a new one is created. */
  contribution?: GoalContribution;
  onSuccess: () => void;
};

function defaultsFor(contribution?: GoalContribution): ContributionFormValues {
  return {
    kind: contribution && contribution.amountCents < 0 ? "withdraw" : "add",
    amount: contribution ? centsToPen(Math.abs(contribution.amountCents)) : "",
    date: contribution?.date ?? todayInLima(),
    note: contribution?.note ?? "",
  };
}

export function useContributionForm({ goalId, contribution, onSuccess }: Options) {
  const save = useSaveContribution();
  const { form, applyServerError, submitError } = useZodForm(
    contributionFormSchema,
    defaultsFor(contribution),
  );

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await save.mutateAsync({ goalId, id: contribution?.id, input: toContributionInput(values) });
    } catch (error) {
      applyServerError({
        message: errorMessage(error),
        fieldErrors: error instanceof ActionFailure ? error.fieldErrors : undefined,
      });
      return;
    }

    const amount = formatPen(penToCents(values.amount) ?? 0);
    toast.success(values.kind === "withdraw" ? `Retiro anotado · ${amount}` : `Aporte anotado · ${amount}`);
    onSuccess();
  });

  return {
    form,
    onSubmit,
    submitError,
    isPending: save.isPending,
    isEditing: Boolean(contribution),
    today: todayInLima(),
  };
}
