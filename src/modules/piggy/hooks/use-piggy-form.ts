"use client";

import { useState } from "react";
import { toast } from "sonner";

import { errorMessage } from "@/lib/action-result";
import { useAccountsByUse } from "@/modules/accounts/hooks/use-accounts-by-use";

import { PIGGY_TEXTS } from "../constants/piggy";
import type { PiggyKind, PiggySettings } from "../schemas/piggy.schema";
import { useIncomeAccountIds, useSavePiggySettings } from "./use-piggy";

/** State and actions of the "Alcancía" settings page. */
export function usePiggyForm(saved: PiggySettings) {
  const accounts = useAccountsByUse();
  const save = useSavePiggySettings();
  const incomeAccountIds = useIncomeAccountIds();
  const [piggyEnabled, setPiggyEnabled] = useState(saved.piggyEnabled);
  const [kind, setKind] = useState<PiggyKind>(saved.piggyKind);
  const [accountId, setAccountId] = useState(saved.piggyAccountId ?? "");
  const [closingEnabled, setClosingEnabled] = useState(saved.closingEnabled);
  const [confirmingChange, setConfirmingChange] = useState(false);
  const [submitError, setSubmitError] = useState<string>();

  // Any active account that is not a credit card can hold the saving, the most used first.
  const eligible = (accounts.data ?? []).filter((a) => a.type !== "card");
  const chosen = eligible.find((a) => a.id === accountId);
  // Changing the account of a piggy bank that already exists asks first.
  const isVirtual = kind === "virtual";
  const isChangingAccount =
    saved.piggyEnabled && saved.piggyKind === "account" && Boolean(saved.piggyAccountId) && piggyEnabled && !isVirtual && accountId !== saved.piggyAccountId;
  const isDirty =
    piggyEnabled !== saved.piggyEnabled ||
    closingEnabled !== saved.closingEnabled ||
    (piggyEnabled && kind !== saved.piggyKind) ||
    (piggyEnabled && !isVirtual && accountId !== (saved.piggyAccountId ?? ""));

  async function persist() {
    setSubmitError(undefined);
    try {
      await save.mutateAsync({
        piggyEnabled,
        piggyKind: kind,
        piggyAccountId: piggyEnabled && !isVirtual ? accountId : null,
        closingEnabled,
      });
      setConfirmingChange(false);
      toast.success(PIGGY_TEXTS.saved);
    } catch (error) {
      setConfirmingChange(false);
      setSubmitError(errorMessage(error));
    }
  }

  return {
    isLoadingAccounts: accounts.isPending,
    eligible: eligible.map((a) => ({ id: a.id, name: a.name, color: a.color })),
    chosenBalanceCents: chosen?.balanceCents ?? null,
    // The chosen account already receives income (for example the salary): worth a warning.
    receivesIncome: !isVirtual && Boolean(chosen) && incomeAccountIds.has(accountId),
    piggyEnabled,
    setPiggyEnabled,
    kind,
    setKind,
    accountId,
    setAccountId,
    closingEnabled,
    setClosingEnabled,
    // The account is required while the function is on.
    canSave: isDirty && (!piggyEnabled || isVirtual || Boolean(chosen)) && !save.isPending,
    isPending: save.isPending,
    submit: () => (isChangingAccount ? setConfirmingChange(true) : void persist()),
    confirmingChange,
    cancelChange: () => setConfirmingChange(false),
    confirmChange: () => void persist(),
    submitError,
  };
}
