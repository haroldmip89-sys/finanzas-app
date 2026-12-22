"use client";

import { useState } from "react";
import { toast } from "sonner";

import { errorMessage } from "@/lib/action-result";
import { formatPen, penToCents } from "@/lib/money";
import { useAccountsByUse } from "@/modules/accounts/hooks/use-accounts-by-use";

import { RESERVE_TEXTS } from "../constants/piggy";
import { useReservePiggy } from "./use-piggy";
import { usePiggySettings } from "./use-piggy";

/** State and actions of the "Reservar" sheet: money from an account to the piggy bank. */
export function useReserveForm({ onSuccess }: { onSuccess: () => void }) {
  const accounts = useAccountsByUse();
  const { settings } = usePiggySettings();
  const reserve = useReservePiggy();
  const [sourceId, setSourceId] = useState("");
  const [amount, setAmount] = useState("");
  const [submitError, setSubmitError] = useState<string>();

  // Any active account that is not a card and is not the piggy bank, the most used first.
  const sources = (accounts.data ?? []).filter((a) => a.type !== "card" && a.id !== settings.piggyAccountId);
  const chosen = sources.find((a) => a.id === sourceId) ?? sources[0];
  const amountCents = penToCents(amount);
  const tooMuch = Boolean(chosen) && amountCents !== null && amountCents > chosen.balanceCents;

  async function submit() {
    if (!chosen || amountCents === null || amountCents <= 0) return;
    setSubmitError(undefined);
    try {
      await reserve.mutateAsync({ sourceAccountId: chosen.id, amountCents });
      toast.success(`${RESERVE_TEXTS.success} · ${formatPen(amountCents)}`);
      onSuccess();
    } catch (error) {
      setSubmitError(errorMessage(error));
    }
  }

  return {
    isLoading: accounts.isPending,
    sources: sources.map((a) => ({ id: a.id, name: a.name, color: a.color })),
    chosenId: chosen?.id ?? "",
    chosenBalanceCents: chosen?.balanceCents ?? 0,
    chooseSource: setSourceId,
    amount,
    setAmount,
    tooMuch,
    canSubmit: Boolean(chosen) && amountCents !== null && amountCents > 0 && !tooMuch && !reserve.isPending,
    isPending: reserve.isPending,
    submit,
    submitError,
  };
}
