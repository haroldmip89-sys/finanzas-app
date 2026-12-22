"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { ActionFailure, errorMessage } from "@/lib/action-result";
import { composeSignedAmount, formatPen } from "@/lib/money";
import { useZodForm } from "@/hooks/use-zod-form";
import type { SelectOption } from "@/components/shared/entity-select";
import { useAccountsByUse } from "@/modules/accounts/hooks/use-accounts-by-use";

import { isCreditAccount } from "@/modules/accounts/account-kind";
import { describeDebt } from "@/modules/accounts/card-summary";

import { getCalibrationPreview } from "../calibration-preview";
import {
  calibrationFormSchema,
  toCalibrationInput,
  type CalibrationFormValues,
} from "../schemas/calibration.schema";
import { useCalibrateAccount } from "./use-calibrate-account";

type Options = {
  /** Account fixed by the caller (e.g. the card it was opened from). */
  accountId?: string;
  onSuccess: () => void;
};

export function useCalibrationForm({ accountId, onSuccess }: Options) {
  const calibrate = useCalibrateAccount();
  const accountsQuery = useAccountsByUse();
  const defaults: CalibrationFormValues = { accountId: accountId ?? "", realBalance: "", negative: false };
  const { form, applyServerError, submitError } = useZodForm(calibrationFormSchema, defaults);

  const selectedId = form.watch("accountId");
  const realBalance = composeSignedAmount(form.watch("realBalance"), form.watch("negative"));
  const accounts = accountsQuery.data ?? [];
  const selected = accounts.find((a) => a.id === selectedId);

  // With a single account there is nothing to choose: preselect it once.
  const preselected = useRef(false);
  useEffect(() => {
    if (accountId || preselected.current || !accountsQuery.data) return;
    preselected.current = true;
    if (accountsQuery.data.length === 1 && !form.getValues("accountId")) {
      form.setValue("accountId", accountsQuery.data[0].id);
    }
  }, [accountId, accountsQuery.data, form]);

  const accountOptions: SelectOption[] = accounts.map((a) => ({ id: a.id, name: a.name, color: a.color }));
  const currentBalanceCents = selected ? selected.balanceCents : null;
  const isCard = selected ? isCreditAccount(selected.type) : false;
  const preview = getCalibrationPreview(currentBalanceCents, realBalance, { isCard });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const result = await calibrate.mutateAsync(toCalibrationInput(values, { isCard }));
      if (isCard) {
        const debt = describeDebt(result.newBalanceCents);
        const shown =
          debt.kind === "debt"
            ? formatPen(debt.cents)
            : debt.kind === "credit"
              ? `a favor ${formatPen(debt.cents)}`
              : "sin deuda";
        toast.success(`Deuda calibrada · ${result.accountName}: ${shown}`);
      } else {
        toast.success(`Saldo calibrado · ${result.accountName}: ${formatPen(result.newBalanceCents)}`);
      }
      onSuccess();
    } catch (error) {
      applyServerError({
        message: errorMessage(error),
        fieldErrors: error instanceof ActionFailure ? error.fieldErrors : undefined,
      });
    }
  });

  return {
    form,
    accountOptions,
    selectedAccountName: selected?.name,
    isCard,
    currentBalanceCents,
    preview,
    // Nothing to do when the balance already matches or is not valid yet.
    canSubmit: preview.kind === "income" || preview.kind === "expense",
    isLoadingOptions: accountsQuery.isPending,
    hasNoAccounts: !accountsQuery.isPending && accounts.length === 0,
    accountFixed: Boolean(accountId),
    onSubmit,
    submitError,
    isPending: calibrate.isPending,
  };
}
