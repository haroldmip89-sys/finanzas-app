"use client";

import { useAccounts } from "@/modules/accounts/hooks/use-accounts";
import { computeAvailableMoney } from "@/modules/available-money/available-money";

import { useVirtualBalance } from "./use-piggy";

/**
 * True when what is set apart in the virtual piggy bank is more than the money that is left in the
 * accounts. False until the accounts are known, so the warning never flashes.
 */
export function useVirtualOverLiquid(): boolean {
  const accounts = useAccounts(false);
  const balance = useVirtualBalance();
  if (!accounts.data) return false;

  const money = computeAvailableMoney(accounts.data, new Date(), balance);
  return balance > money.liquidCents - money.reservedCents;
}
