"use client";

import { useState } from "react";
import { toast } from "sonner";

import { ActionFailure, errorMessage } from "@/lib/action-result";
import { celebrate } from "@/lib/confetti";
import { centsToPen, formatPen, penToCents } from "@/lib/money";
import { useCategories } from "@/modules/categories/hooks/use-categories";

import { BUDGETS_BULK_TEXTS } from "../constants/budgets-bulk";
import { orderBudgetCategories } from "../order-budget-categories";
import { useSaveBudgetsBulk } from "./use-budget-mutations";
import { useBudgets } from "./use-budgets";

/** What was typed, in cents; null for empty, zero or invalid text. */
function parseAmount(text: string | undefined): number | null {
  if (!text) return null;
  const cents = penToCents(text);
  return cents !== null && cents > 0 ? cents : null;
}

/** State and actions of the "Presupuesto del mes" sheet. */
export function useBudgetsBulkForm({ month, onSuccess }: { month: string; onSuccess: () => void }) {
  const categories = useCategories(false);
  const budgets = useBudgets(month);
  const save = useSaveBudgetsBulk();

  // What the person typed; a box that was not touched shows the budget already set (if any).
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string>();

  const rows = orderBudgetCategories(categories.data ?? []);
  const current = new Map((budgets.data?.items ?? []).map((b) => [b.categoryId, centsToPen(b.amountCents)] as const));
  const amountOf = (categoryId: string) => typed[categoryId] ?? current.get(categoryId) ?? "";

  const entries = rows.flatMap((category) => {
    const amountCents = parseAmount(amountOf(category.id));
    return amountCents === null ? [] : [{ categoryId: category.id, amountCents }];
  });
  const totalCents = entries.reduce((sum, e) => sum + e.amountCents, 0);

  const isLoading = categories.isPending || budgets.isPending;
  const loadFailed = categories.isError || budgets.isError;

  async function submit() {
    setSubmitError(undefined);
    try {
      const result = await save.mutateAsync({ month, entries });
      toast.success(
        `Presupuesto guardado · ${result.saved} ${result.saved === 1 ? "categoría" : "categorías"} · ${formatPen(totalCents)}`,
      );
      // Only a new budget is celebrated, not an adjustment of the ones that already existed.
      if (result.created > 0) void celebrate();
      onSuccess();
    } catch (error) {
      const fieldMessage = error instanceof ActionFailure ? error.fieldErrors?.categoryId : undefined;
      setSubmitError(fieldMessage ?? errorMessage(error));
    }
  }

  return {
    isLoading,
    loadError: loadFailed ? BUDGETS_BULK_TEXTS.loadError : undefined,
    reload: () => {
      if (categories.isError) categories.refetch();
      if (budgets.isError) budgets.refetch();
    },
    rows,
    hasNoCategories: !isLoading && !loadFailed && rows.length === 0,
    amountOf,
    setAmount: (categoryId: string, value: string) => setTyped((t) => ({ ...t, [categoryId]: value })),
    totalCents,
    count: entries.length,
    canSave: entries.length > 0 && !save.isPending && !isLoading && !loadFailed,
    isPending: save.isPending,
    submit,
    submitError,
  };
}
