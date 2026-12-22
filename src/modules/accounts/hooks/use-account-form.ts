"use client";

import { ActionFailure, errorMessage } from "@/lib/action-result";
import { useZodForm } from "@/hooks/use-zod-form";
import { DEFAULT_ACCOUNT_COLOR, isAccountColor } from "@/lib/account-colors";
import { splitSignedAmount } from "@/lib/money";

import { isCreditAccount } from "../account-kind";
import {
  accountFormSchema,
  balanceToFormValue,
  toAccountInput,
  type AccountFormValues,
} from "../schemas/account.schema";
import type { Account } from "../types/account.types";
import { useSaveAccount } from "./use-account-mutations";

function defaultsFor(account?: Account): AccountFormValues {
  // The form shows the amount without sign and a checkbox for the minus.
  const balance = account
    ? splitSignedAmount(balanceToFormValue(account.type, account.initialBalanceCents))
    : { amount: "", negative: false };
  return {
    name: account?.name ?? "",
    type: account?.type ?? "cash",
    initialBalance: balance.amount,
    negative: balance.negative,
    color: account && isAccountColor(account.color) ? account.color : DEFAULT_ACCOUNT_COLOR,
    includeInAvailable: account?.includeInAvailable ?? true,
  };
}

type Options = { account?: Account; onSuccess: () => void };

export function useAccountForm({ account, onSuccess }: Options) {
  const save = useSaveAccount();
  const { form, applyServerError, submitError } = useZodForm(
    accountFormSchema,
    defaultsFor(account),
  );

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await save.mutateAsync({ id: account?.id, input: toAccountInput(values) });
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
    // A card's balance is a debt: the form asks for "Deuda" instead of a balance.
    isCard: isCreditAccount(form.watch("type")),
    onSubmit,
    submitError,
    isPending: save.isPending,
    isEditing: Boolean(account),
  };
}
