"use client";

import { useClerk } from "@clerk/nextjs";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { errorMessage, unwrapResult } from "@/lib/action-result";
import { BALANCE_VISIBILITY_STORAGE_KEY } from "@/lib/balance-privacy";
import { GET_STARTED_DISMISSED_KEY, GET_STARTED_OPTIONAL_KEY } from "@/modules/getting-started/constants/guide";
import { SIDEBAR_HIDDEN_STORAGE_KEY } from "@/modules/shell/constants/sidebar";

import { deleteAccountAction } from "../actions/account-deletion.actions";
import { ACCOUNT_DELETED_REDIRECT, DELETE_CONFIRMATION_WORD } from "../constants/account-deletion";

/** Preferences kept on this device; they go away with the account. */
const DEVICE_PREFERENCE_KEYS = [
  BALANCE_VISIBILITY_STORAGE_KEY,
  GET_STARTED_DISMISSED_KEY,
  GET_STARTED_OPTIONAL_KEY,
  SIDEBAR_HIDDEN_STORAGE_KEY,
];

function clearDevicePreferences() {
  try {
    for (const key of DEVICE_PREFERENCE_KEYS) window.localStorage.removeItem(key);
  } catch {
    // Storage blocked: there is nothing to clear.
  }
}

/** State and actions of the "Eliminar mi cuenta" dialog. */
export function useDeleteAccount() {
  const { signOut } = useClerk();
  const client = useQueryClient();
  const [typed, setTyped] = useState("");

  const mutation = useMutation({
    mutationFn: async () => unwrapResult(await deleteAccountAction({ confirmation: typed })),
    onSuccess: async () => {
      clearDevicePreferences();
      client.clear();
      await signOut({ redirectUrl: ACCOUNT_DELETED_REDIRECT });
    },
  });

  return {
    typed,
    setTyped,
    // Exact match, capitals included: a slip must not delete anything.
    canConfirm: typed === DELETE_CONFIRMATION_WORD && !mutation.isPending,
    isDeleting: mutation.isPending,
    error: mutation.isError ? errorMessage(mutation.error) : undefined,
    confirm: () => mutation.mutate(),
    reset: () => {
      setTyped("");
      mutation.reset();
    },
  };
}
