"use client";

import { useState } from "react";
import { toast } from "sonner";

import { errorMessage } from "@/lib/action-result";

import { CLOSING_TEXTS } from "../constants/closings";
import { useUndoClosing } from "./use-closings";

/** Asks before undoing a closing, then undoes it. */
export function useUndoClosingFlow({ onDone }: { onDone: () => void }) {
  const undo = useUndoClosing();
  const [target, setTarget] = useState<string | null>(null);
  const [error, setError] = useState<string>();

  async function confirm() {
    if (!target) return;
    setError(undefined);
    try {
      await undo.mutateAsync(target);
      toast.success(CLOSING_TEXTS.undone);
      setTarget(null);
      onDone();
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }

  return {
    isAsking: target !== null,
    ask: (id: string) => {
      setError(undefined);
      setTarget(id);
    },
    cancel: () => setTarget(null),
    confirm,
    isPending: undo.isPending,
    error,
  };
}
