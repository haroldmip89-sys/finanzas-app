"use client";

import { useQuery } from "@tanstack/react-query";

import { errorMessage, unwrapResult } from "@/lib/action-result";

import { listGlossaryAction } from "../actions/glossary.actions";

export const glossaryKey = ["glossary"] as const;

/** The published terms, with loading and error state ready for the page. */
export function useGlossary() {
  const query = useQuery({
    queryKey: glossaryKey,
    queryFn: async () => unwrapResult(await listGlossaryAction()),
  });

  return {
    items: query.data ?? [],
    isLoading: query.isPending,
    loadError: query.isError ? errorMessage(query.error) : undefined,
    reload: () => query.refetch(),
  };
}
