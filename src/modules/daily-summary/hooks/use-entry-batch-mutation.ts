"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrapResult } from "@/lib/action-result";
import { budgetsKey } from "@/lib/query-keys";
import { accountsKey } from "@/modules/accounts/hooks/use-accounts";
import { transactionsKey } from "@/modules/transactions/hooks/use-transactions";

import { createEntryBatchAction } from "../actions/entry-batch.actions";
import type { EntryBatchInput } from "../schemas/entry-batch.schema";

/** The summary creates transactions: balances, movements, budgets and Inicio all refresh. */
export function useSaveEntryBatch() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: EntryBatchInput) => unwrapResult(await createEntryBatchAction(input)),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: transactionsKey }),
        client.invalidateQueries({ queryKey: accountsKey }),
        client.invalidateQueries({ queryKey: budgetsKey }),
      ]);
    },
  });
}
