"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { unwrapResult } from "@/lib/action-result";
import { closingsKey, piggyKey } from "@/lib/query-keys";
import { accountsKey } from "@/modules/accounts/hooks/use-accounts";
import { transfersKey } from "@/modules/transfers/hooks/use-transfers";

import {
  closePeriodAction,
  closingNoticesAction,
  dismissAllClosingsAction,
  dismissClosingAction,
  listClosingsAction,
  markClosingSeenAction,
  pendingClosingsAction,
  undoClosingAction,
} from "../actions/closings.actions";
import type { ClosePeriodInput } from "../schemas/closing.schema";

/** The oldest period waiting to be closed, with its result. */
export function usePendingClosings(enabled: boolean) {
  return useQuery({
    queryKey: [...closingsKey, "pending"],
    queryFn: async () => unwrapResult(await pendingClosingsAction()),
    enabled,
  });
}

/** Every closing, for the history page. */
export function useClosings() {
  return useQuery({
    queryKey: [...closingsKey, "list"],
    queryFn: async () => unwrapResult(await listClosingsAction()),
  });
}

/** What the bell shows. */
export function useClosingNotices(enabled: boolean) {
  return useQuery({
    queryKey: [...closingsKey, "notices"],
    queryFn: async () => unwrapResult(await closingNoticesAction()),
    enabled,
  });
}

/** Closing and undoing can move money, so the balances and the transfers are refreshed too. */
function useRefreshAll() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: closingsKey }),
      client.invalidateQueries({ queryKey: accountsKey }),
      client.invalidateQueries({ queryKey: transfersKey }),
      // A virtual reservation changes the balance of the piggy bank and the money available.
      client.invalidateQueries({ queryKey: piggyKey }),
    ]);
}

export function useClosePeriod() {
  const refresh = useRefreshAll();
  return useMutation({
    mutationFn: async (input: ClosePeriodInput) => unwrapResult(await closePeriodAction(input)),
    onSuccess: refresh,
  });
}

export function useUndoClosing() {
  const refresh = useRefreshAll();
  return useMutation({
    mutationFn: async (id: string) => unwrapResult(await undoClosingAction(id)),
    onSuccess: refresh,
  });
}

/** Notices only change what the bell shows, never money. */
function useRefreshClosings() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: closingsKey });
}

export function useMarkClosingSeen() {
  const refresh = useRefreshClosings();
  return useMutation({
    mutationFn: async (id: string) => unwrapResult(await markClosingSeenAction(id)),
    onSuccess: refresh,
  });
}

export function useDismissClosing() {
  const refresh = useRefreshClosings();
  return useMutation({
    mutationFn: async (id: string) => unwrapResult(await dismissClosingAction(id)),
    onSuccess: refresh,
  });
}

export function useDismissAllClosings() {
  const refresh = useRefreshClosings();
  return useMutation({
    mutationFn: async () => unwrapResult(await dismissAllClosingsAction()),
    onSuccess: refresh,
  });
}
