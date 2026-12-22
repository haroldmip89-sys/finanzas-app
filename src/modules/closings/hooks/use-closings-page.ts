"use client";

import { useState } from "react";

import { errorMessage } from "@/lib/action-result";
import { usePiggySettings } from "@/modules/piggy/hooks/use-piggy";

import { summarizeClosings } from "../closings-summary";
import { useClosings } from "./use-closings";
import type { ClosingItem } from "../types/closing.types";

/** State of the "Historial de cierres" page. */
export function useClosingsPage() {
  const query = useClosings();
  const { settings } = usePiggySettings();
  const [detailId, setDetailId] = useState<string | null>(null);

  const items = query.data ?? [];
  // The list comes newest first: the first one that was not undone is the last closing.
  const lastActiveId = items.find((item) => item.revertedAt === null)?.id ?? null;

  return {
    items,
    summary: summarizeClosings(items),
    isLoading: query.isPending,
    loadError: query.isError ? errorMessage(query.error) : undefined,
    reload: () => query.refetch(),
    isOff: !settings.closingEnabled,
    detail: (items.find((i) => i.id === detailId) ?? null) as ClosingItem | null,
    canUndoDetail: detailId !== null && detailId === lastActiveId,
    openDetail: setDetailId,
    closeDetail: () => setDetailId(null),
  };
}
