"use client";

import { errorMessage } from "@/lib/action-result";
import { currentMonthKey } from "@/lib/dates";
import { useAccounts } from "@/modules/accounts/hooks/use-accounts";
import { useBudgets } from "@/modules/budgets/hooks/use-budgets";
import { useTransactions } from "@/modules/transactions/hooks/use-transactions";

import { computeProgress } from "../get-started-progress";

/** Just one transaction is asked for: only whether there is any (its total) is needed. */
const ANY_TRANSACTION = { page: 1, pageSize: 1 } as const;

/** Where the person is in the guide, from the data they already have (no new query, no data saved). */
export function useGetStarted() {
  const accounts = useAccounts(false);
  const budgets = useBudgets(currentMonthKey());
  const transactions = useTransactions({ ...ANY_TRANSACTION });

  const failed = [accounts, budgets, transactions].find((query) => query.isError);
  const isLoading = accounts.isPending || budgets.isPending || transactions.isPending;

  const progress =
    accounts.data && budgets.data && transactions.data
      ? computeProgress({
          accountsWithBalance: accounts.data.filter((a) => a.balanceCents !== 0).length,
          budgetsThisMonth: budgets.data.items.length,
          transactions: transactions.data.total,
        })
      : null;

  return {
    isLoading: isLoading && !failed,
    loadError: failed ? errorMessage(failed.error) : undefined,
    reload: () => [accounts, budgets, transactions].forEach((query) => query.isError && query.refetch()),
    progress,
  };
}
