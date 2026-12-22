"use client";

import { useState } from "react";
import { toast } from "sonner";

import { errorMessage } from "@/lib/action-result";
import { formatPen, penToCents } from "@/lib/money";
import { useAvailableCents } from "@/modules/available-money/hooks/use-available-cents";

import { VIRTUAL_MOVE_TEXTS } from "../constants/piggy";
import { usePiggyOverview, useReleaseVirtual, useReserveVirtual, useVirtualBalance } from "./use-piggy";

export type VirtualMoveKind = "reserve" | "release";

/** State and actions of "Reservar" / "Liberar" in the virtual piggy bank: only an amount. */
export function useVirtualMoveForm({ kind, onSuccess }: { kind: VirtualMoveKind; onSuccess: () => void }) {
  const available = useAvailableCents();
  const balance = useVirtualBalance();
  const { overview } = usePiggyOverview();
  const reserve = useReserveVirtual();
  const release = useReleaseVirtual();
  const mutation = kind === "reserve" ? reserve : release;
  const [amount, setAmount] = useState("");
  const [submitError, setSubmitError] = useState<string>();

  // What can be moved: the money available when setting apart, what the piggy bank holds when releasing.
  // What goals hold from the piggy bank stays set apart: only the free part can be released.
  const freeCents = overview ? Math.max(overview.freeCents, 0) : balance;
  const maxCents = kind === "reserve" ? Math.max(available ?? 0, 0) : freeCents;
  const amountCents = penToCents(amount);
  const tooMuch = amountCents !== null && amountCents > maxCents;

  async function submit() {
    if (amountCents === null || amountCents <= 0) return;
    setSubmitError(undefined);
    try {
      await mutation.mutateAsync({ amountCents });
      toast.success(
        `${kind === "reserve" ? VIRTUAL_MOVE_TEXTS.reserveSuccess : VIRTUAL_MOVE_TEXTS.releaseSuccess} · ${formatPen(amountCents)}`,
      );
      onSuccess();
    } catch (error) {
      setSubmitError(errorMessage(error));
    }
  }

  return {
    amount,
    setAmount,
    maxCents,
    tooMuch,
    tooMuchText: kind === "reserve" ? VIRTUAL_MOVE_TEXTS.tooMuchAvailable : VIRTUAL_MOVE_TEXTS.tooMuchPiggy,
    canSubmit: amountCents !== null && amountCents > 0 && !tooMuch && !mutation.isPending,
    isPending: mutation.isPending,
    submit,
    submitError,
  };
}
