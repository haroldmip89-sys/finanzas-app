"use client";

import { useState } from "react";
import { toast } from "sonner";

import { useZodForm } from "@/hooks/use-zod-form";
import { ActionFailure, errorMessage } from "@/lib/action-result";
import { todayInLima } from "@/lib/dates";
import { centsToPen, formatPen, penToCents } from "@/lib/money";
import { usePiggyOverview } from "@/modules/piggy/hooks/use-piggy";

import { SOURCE_TEXTS } from "../constants/goals-texts";
import {
  contributionFormSchema,
  toContributionInput,
  type ContributionFormValues,
} from "../schemas/goal.schema";
import type { GoalContribution, GoalItem } from "../types/goal.types";
import { useSaveContribution } from "./use-goals-mutations";

type Options = {
  goal: GoalItem;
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

export function useContributionForm({ goal, contribution, onSuccess }: Options) {
  const save = useSaveContribution();
  const piggy = usePiggyOverview();
  const [choice, setChoice] = useState<boolean>();
  const { form, applyServerError, submitError } = useZodForm(
    contributionFormSchema,
    defaultsFor(contribution),
  );

  const kind = form.watch("kind");
  const freeCents = piggy.overview ? Math.max(piggy.overview.freeCents, 0) : 0;
  const heldCents = goal.fromPiggyCents;
  // The source is only chosen when the piggy bank is on and there is something to assign or give back.
  const canChoose = !contribution && piggy.enabled && (kind === "withdraw" ? heldCents > 0 : freeCents > 0);
  const defaultFromPiggy = kind === "withdraw" ? heldCents > 0 : freeCents > 0;
  // An existing movement keeps its source.
  const fromPiggy = contribution ? contribution.fromPiggy : canChoose ? (choice ?? defaultFromPiggy) : false;
  const amountCents = penToCents(form.watch("amount"));
  const tooMuchFree = fromPiggy && kind === "add" && !contribution && amountCents !== null && amountCents > freeCents;

  const onSubmit = form.handleSubmit(async (values) => {
    if (tooMuchFree) {
      form.setError("amount", { message: SOURCE_TEXTS.tooMuchFree });
      return;
    }
    try {
      await save.mutateAsync({ goalId: goal.id, id: contribution?.id, input: toContributionInput(values, fromPiggy) });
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
    kind,
    canChoose,
    fromPiggy,
    chooseSource: setChoice,
    freeCents,
    heldCents,
    keepsSource: Boolean(contribution?.fromPiggy),
    onSubmit,
    submitError,
    isPending: save.isPending,
    isEditing: Boolean(contribution),
    today: todayInLima(),
  };
}
