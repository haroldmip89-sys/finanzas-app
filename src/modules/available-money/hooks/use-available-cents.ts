"use client";

import { useAccounts } from "@/modules/accounts/hooks/use-accounts";
import { useVirtualBalance } from "@/modules/piggy/hooks/use-piggy";

import { computeAvailableMoney } from "../available-money";

/** The money available now (what the main card shows), or null until the accounts are known. */
export function useAvailableCents(): number | null {
  const accounts = useAccounts(false);
  const virtual = useVirtualBalance();
  return accounts.data ? computeAvailableMoney(accounts.data, new Date(), virtual).availableCents : null;
}
