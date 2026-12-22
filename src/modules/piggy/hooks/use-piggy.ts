"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { unwrapResult } from "@/lib/action-result";
import { closingsKey, piggyKey } from "@/lib/query-keys";
import { accountsKey } from "@/modules/accounts/hooks/use-accounts";
import { transfersKey } from "@/modules/transfers/hooks/use-transfers";

import {
  getPiggySettingsAction,
  incomeAccountIdsAction,
  piggyMovementsAction,
  piggyOverviewAction,
  releaseVirtualAction,
  reservePiggyAction,
  reserveVirtualAction,
  savePiggySettingsAction,
  virtualBalanceAction,
} from "../actions/piggy.actions";
import type { PiggySettings, PiggySettingsInput, ReserveInput, VirtualMoveInput } from "../schemas/piggy.schema";

const OFF: PiggySettings = { piggyEnabled: false, piggyKind: "account", piggyAccountId: null, closingEnabled: false, closingEnabledAt: null };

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

/** The accounts that received income lately (ids), to warn when one of them is chosen as the piggy bank. */
export function useIncomeAccountIds() {
  const query = useQuery({
    queryKey: [...piggyKey, "income-accounts"],
    queryFn: async () => unwrapResult(await incomeAccountIdsAction()),
  });
  return new Set(query.data ?? []);
}

const virtualBalanceKey = [...piggyKey, "virtual-balance"] as const;
const movementsKey = [...piggyKey, "movements"] as const;

/** What is set apart in the virtual piggy bank (0 until it is known, so nothing flashes). */
export function useVirtualBalance() {
  const query = useQuery({
    queryKey: virtualBalanceKey,
    queryFn: async () => unwrapResult(await virtualBalanceAction()),
  });
  return query.data ?? 0;
}

/** The latest movements of the virtual piggy bank. */
export function usePiggyMovements() {
  const query = useQuery({
    queryKey: movementsKey,
    queryFn: async () => unwrapResult(await piggyMovementsAction()),
  });
  return { movements: query.data ?? [], isLoading: query.isPending };
}

/** Sets money apart (or takes it out) without moving it between accounts: refreshes what shows the available money. */
function useVirtualMove(action: (input: VirtualMoveInput) => Promise<Awaited<ReturnType<typeof reserveVirtualAction>>>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: VirtualMoveInput) => unwrapResult(await action(input)),
    onSuccess: () => Promise.all([client.invalidateQueries({ queryKey: piggyKey }), client.invalidateQueries({ queryKey: closingsKey })]),
  });
}

export const useReserveVirtual = () => useVirtualMove(reserveVirtualAction);
export const useReleaseVirtual = () => useVirtualMove(releaseVirtualAction);

/** Total, assigned to goals and free: null until they are known. Off when the piggy bank is off. */
export function usePiggyOverview() {
  const { settings } = usePiggySettings();
  const query = useQuery({
    queryKey: [...piggyKey, "overview"],
    queryFn: async () => unwrapResult(await piggyOverviewAction()),
    enabled: settings.piggyEnabled,
  });
  return { enabled: settings.piggyEnabled, overview: settings.piggyEnabled ? (query.data ?? null) : null };
}
