"use client";

import { useQuery } from "@tanstack/react-query";

import { errorMessage, unwrapResult } from "@/lib/action-result";

import { listFaqAction } from "../actions/faq.actions";

export const faqKey = ["faq"] as const;

/** The published questions, with loading and error state ready for the page. */
export function useFaq() {
  const query = useQuery({
    queryKey: faqKey,
    queryFn: async () => unwrapResult(await listFaqAction()),
  });

  return {
    items: query.data ?? [],
    isLoading: query.isPending,
    loadError: query.isError ? errorMessage(query.error) : undefined,
    reload: () => query.refetch(),
  };
}
