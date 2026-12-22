"use client";

import { useState } from "react";
import { toast } from "sonner";

import { errorMessage } from "@/lib/action-result";
import { celebrate } from "@/lib/confetti";
import { penToCents } from "@/lib/money";
import { useAccountsByUse } from "@/modules/accounts/hooks/use-accounts-by-use";
import { useAvailableCents } from "@/modules/available-money/hooks/use-available-cents";
import { usePiggySettings } from "@/modules/piggy/hooks/use-piggy";

import { CLOSING_TEXTS } from "../constants/closings";
import type { NextClosing } from "../types/closing.types";
import { useClosePeriod } from "./use-closings";

/** State and actions of the "Cierre del período" sheet. */
export function useClosingForm({ next, onSuccess }: { next: NextClosing; onSuccess: () => void }) {
  const accounts = useAccountsByUse();
  const { settings } = usePiggySettings();
  const close = useClosePeriod();
  const availableCents = useAvailableCents();
  const [sourceId, setSourceId] = useState("");
  const [amount, setAmount] = useState("");
  const [submitError, setSubmitError] = useState<string>();

  const positiveCents = Math.max(next.balanceCents, 0);
  const canReserve = settings.piggyEnabled && positiveCents > 0;
  // With the virtual piggy bank no account is chosen: the money stays where it is.
  const isVirtual = settings.piggyEnabled && settings.piggyKind === "virtual";
  // Any active account that is not a card and is not the piggy bank, the most used first.
  const sources = (accounts.data ?? []).filter((a) => a.type !== "card" && a.id !== settings.piggyAccountId);
  const chosen = sources.find((a) => a.id === sourceId) ?? sources[0];

  const typedCents = amount.trim() === "" ? 0 : penToCents(amount);
  const reservedCents = canReserve && typedCents !== null ? typedCents : 0;
  const errorText =
    typedCents === null
      ? "Ingresa un monto válido, ej. 100.00"
      : reservedCents > positiveCents
        ? CLOSING_TEXTS.tooMuchBalance
        : isVirtual && availableCents !== null && reservedCents > Math.max(availableCents, 0)
          ? CLOSING_TEXTS.tooMuchAvailable
          : !isVirtual && chosen && reservedCents > chosen.balanceCents
            ? CLOSING_TEXTS.tooMuchSource
            : undefined;

  async function submit() {
    setSubmitError(undefined);
    try {
      await close.mutateAsync({
        from: next.from,
        reservedCents,
        sourceAccountId: reservedCents > 0 && !isVirtual ? (chosen?.id ?? null) : null,
      });
      toast.success(CLOSING_TEXTS.closed);
      if (reservedCents > 0) void celebrate();
      onSuccess();
    } catch (error) {
      setSubmitError(errorMessage(error));
    }
  }

  return {
    positive: next.balanceCents > 0,
    canReserve,
    hasPiggy: settings.piggyEnabled,
    isVirtual,
    availableCents,
    sources: sources.map((a) => ({ id: a.id, name: a.name, color: a.color })),
    chosenId: chosen?.id ?? "",
    chosenBalanceCents: chosen?.balanceCents ?? 0,
    chooseSource: setSourceId,
    amount,
    setAmount,
    reservedCents,
    // Only a positive balance can leave something without reserving.
    unreservedCents: positiveCents - reservedCents,
    errorText,
    canSubmit: errorText === undefined && !close.isPending && (reservedCents === 0 || isVirtual || Boolean(chosen)),
    isPending: close.isPending,
    submit,
    submitError,
  };
}
