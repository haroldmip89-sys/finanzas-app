"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";

import { errorMessage } from "@/lib/action-result";
import { todayInLima } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import { useAccountsByUse } from "@/modules/accounts/hooks/use-accounts-by-use";
import { useCategories } from "@/modules/categories/hooks/use-categories";
import { useFrequentCategories } from "@/modules/transactions/hooks/use-frequent-categories";
import { useTransactions } from "@/modules/transactions/hooks/use-transactions";

import { amountKey, buildEntries, orderCategories, summarizeEntries } from "../daily-summary-math";
import { useSaveEntryBatch } from "./use-entry-batch-mutation";

/** Enough to count the movements of one day for the reminder. */
const DAY_MOVEMENTS_LIMIT = 100;

type Section = "expense" | "income";

/** State and actions of the "Resumen del día" sheet. */
export function useDailySummaryForm({ onSuccess }: { onSuccess: () => void }) {
  const accounts = useAccountsByUse();
  const categories = useCategories(false);
  const frequentExpenses = useFrequentCategories("expense");
  const frequentIncomes = useFrequentCategories("income");
  const save = useSaveEntryBatch();

  const [date, setDate] = useState(() => todayInLima());
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<Section, boolean>>({ expense: false, income: false });
  const [submitError, setSubmitError] = useState<string>();
  // Same payload, same key: a retry after a lost answer cannot duplicate. A changed payload gets a new key.
  const attempt = useRef<{ fingerprint: string; key: string } | null>(null);

  // What is already registered on the chosen day, so the person does not enter it twice.
  const dayMovements = useTransactions(
    { from: date, to: date, page: 1, pageSize: DAY_MOVEMENTS_LIMIT },
    { enabled: date !== "" },
  );
  const registeredCount = (dayMovements.data?.items ?? []).filter((item) => !item.isAdjustment).length;

  const accountList = accounts.data ?? [];
  const activeAccountId =
    accountList.find((a) => a.id === selectedAccountId)?.id ?? accountList[0]?.id ?? null;

  const allCategories = categories.data ?? [];
  const kindOf = new Map(allCategories.map((c) => [c.id, c.kind] as const));
  const sections = {
    expense: orderCategories(allCategories, "expense", (frequentExpenses.data ?? []).map((c) => c.id)),
    income: orderCategories(allCategories, "income", (frequentIncomes.data ?? []).map((c) => c.id)),
  };

  const entries = buildEntries(amounts, kindOf, accountList.map((a) => a.id));
  const totals = summarizeEntries(entries);

  const submit = async () => {
    if (entries.length === 0) return;
    setSubmitError(undefined);

    const fingerprint = JSON.stringify([date, entries]);
    if (attempt.current?.fingerprint !== fingerprint) {
      attempt.current = { fingerprint, key: crypto.randomUUID() };
    }

    try {
      const result = await save.mutateAsync({ idempotencyKey: attempt.current.key, date, entries });
      toast.success(
        result.replayed
          ? "Este resumen ya estaba guardado."
          : `Resumen guardado · ${result.created} ${result.created === 1 ? "movimiento" : "movimientos"} · ${formatPen(totals.expenseCents)} en gastos`,
      );
      onSuccess();
    } catch (error) {
      // Everything typed stays so the user can try again.
      setSubmitError(errorMessage(error));
    }
  };

  return {
    isLoading: accounts.isPending || categories.isPending,
    loadError: accounts.isError || categories.isError,
    reload: () => {
      void accounts.refetch();
      void categories.refetch();
    },
    hasNoAccounts: !accounts.isPending && accountList.length === 0,

    date,
    setDate,
    today: todayInLima(),
    registeredCount,

    accounts: accountList,
    activeAccountId,
    selectAccount: setSelectedAccountId,

    sections,
    expanded,
    toggleExpanded: (section: Section) => setExpanded((prev) => ({ ...prev, [section]: !prev[section] })),

    amountOf: (categoryId: string) =>
      activeAccountId ? (amounts[amountKey(activeAccountId, categoryId)] ?? "") : "",
    setAmount: (categoryId: string, value: string) => {
      if (!activeAccountId) return;
      setAmounts((prev) => ({ ...prev, [amountKey(activeAccountId, categoryId)]: value }));
    },

    entryCount: entries.length,
    totals,
    canSave: entries.length > 0 && !save.isPending,
    isPending: save.isPending,
    submit,
    submitError,
  };
}
