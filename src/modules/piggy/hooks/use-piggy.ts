"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { unwrapResult } from "@/lib/action-result";
import { closingsKey, piggyKey } from "@/lib/query-keys";
import { accountsKey } from "@/modules/accounts/hooks/use-accounts";
import { transfersKey } from "@/modules/transfers/hooks/use-transfers";

import { getPiggySettingsAction, reservePiggyAction, savePiggySettingsAction } from "../actions/piggy.actions";
import type { PiggySettings, PiggySettingsInput, ReserveInput } from "../schemas/piggy.schema";

const OFF: PiggySettings = { piggyEnabled: false, piggyAccountId: null, closingEnabled: false, closingEnabledAt: null };

/** The piggy bank settings. Until they are known everything counts as off, so nothing flashes on screen. */
export function usePiggySettings() {
  const query = useQuery({
    queryKey: piggyKey,
    queryFn: async () => unwrapResult(await getPiggySettingsAction()),
  });

  return {
    settings: query.data ?? OFF,
    isLoaded: query.isSuccess,
    isError: query.isError,
    refetch: () => query.refetch(),
  };
}

export function useSavePiggySettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: PiggySettingsInput) => unwrapResult(await savePiggySettingsAction(input)),
    onSuccess: async (data) => {
      client.setQueryData(piggyKey, data);
      await Promise.all([
        client.invalidateQueries({ queryKey: accountsKey }),
        client.invalidateQueries({ queryKey: closingsKey }),
      ]);
    },
  });
}

/** A reservation is a transfer, so the balances and the transfers are refreshed. */
export function useReservePiggy() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: ReserveInput) => unwrapResult(await reservePiggyAction(input)),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: accountsKey }),
        client.invalidateQueries({ queryKey: transfersKey }),
      ]);
    },
  });
}
