"use client";

import { useQuery } from "@tanstack/react-query";

import { unwrapResult } from "@/lib/action-result";

import { accountUsageAction } from "../actions/accounts.actions";
import { orderAccountsByUse } from "../order-accounts-by-use";
import { accountsKey, useAccounts } from "./use-accounts";

/** The active accounts, the most used ones first (refreshed whenever a movement is saved). */
export function useAccountsByUse() {
  const accounts = useAccounts(false);
  const usage = useQuery({
    queryKey: [...accountsKey, "usage"],
    queryFn: async () => unwrapResult(await accountUsageAction()),
  });

  return {
    data: accounts.data ? orderAccountsByUse(accounts.data, usage.data ?? []) : undefined,
    // The order is a nicety: the accounts are shown even if the usage did not load.
    isPending: accounts.isPending,
    isError: accounts.isError,
    refetch: accounts.refetch,
  };
}
