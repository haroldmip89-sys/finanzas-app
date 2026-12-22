"use client";

import { useState } from "react";

import { usePiggySettings } from "@/modules/piggy/hooks/use-piggy";

import {
  useClosingNotices,
  useDismissAllClosings,
  useDismissClosing,
  useMarkClosingSeen,
} from "./use-closings";
import type { ClosingItem } from "../types/closing.types";

/** State of the bell: the notices of the closings and what can be done with them. */
export function useNotificationsBell() {
  const { settings } = usePiggySettings();
  const notices = useClosingNotices(settings.closingEnabled);
  const markSeen = useMarkClosingSeen();
  const dismiss = useDismissClosing();
  const dismissAll = useDismissAllClosings();
  const [detail, setDetail] = useState<ClosingItem | null>(null);

  const items = notices.data?.items ?? [];
  // Only the last closing can be undone: it is the newest one that was not reverted.
  const lastId = items[0]?.id ?? null;

  return {
    // Without the history the bell is not shown at all and its place stays free.
    visible: settings.closingEnabled,
    items,
    hasUnseen: (notices.data?.unseenCount ?? 0) > 0,
    open: (item: ClosingItem) => {
      setDetail(item);
      if (item.seenAt === null) markSeen.mutate(item.id);
    },
    dismiss: (id: string) => dismiss.mutate(id),
    dismissAll: () => dismissAll.mutate(),
    detail,
    canUndoDetail: detail !== null && detail.id === lastId,
    closeDetail: () => setDetail(null),
  };
}
