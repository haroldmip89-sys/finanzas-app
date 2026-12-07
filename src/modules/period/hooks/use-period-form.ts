"use client";

import { useState } from "react";
import { toast } from "sonner";

import { errorMessage } from "@/lib/action-result";

import { PERIOD_TEXTS } from "../constants/period";
import { useSavePeriod } from "./use-period";

/** State and actions of the "Período del balance" form. */
export function usePeriodForm(initialDay: number) {
  const save = useSavePeriod();
  const [day, setDay] = useState(initialDay);
  const [submitError, setSubmitError] = useState<string>();

  async function submit() {
    setSubmitError(undefined);
    try {
      await save.mutateAsync({ startDay: day });
      toast.success(PERIOD_TEXTS.saved);
    } catch (error) {
      setSubmitError(errorMessage(error));
    }
  }

  return { day, setDay, submit, submitError, isPending: save.isPending };
}
