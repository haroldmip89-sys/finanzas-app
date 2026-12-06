import { penToCents } from "@/lib/money";

import { FEATURED_CATEGORIES } from "./constants/daily-summary";

type CategoryLike = { id: string; name: string; kind: "income" | "expense"; icon: string | null; systemKey: string | null };

export type SummaryEntry = {
  accountId: string;
  categoryId: string;
  type: "income" | "expense";
  amountCents: number;
};

/** Key of one amount box: each category belongs to one type, so account + category is enough. */
export const amountKey = (accountId: string, categoryId: string) => `${accountId}:${categoryId}`;

/** What was typed, in cents; null for empty, zero or invalid text. */
export function parseAmount(text: string | undefined): number | null {
  if (!text) return null;
  const cents = penToCents(text);
  return cents !== null && cents > 0 ? cents : null;
}

/**
 * The categories of a type, most used first (the order of `frequentIds`),
 * then the rest by name. The first ones are the featured rows.
 */
export function orderCategories<T extends CategoryLike>(
  all: T[],
  type: "income" | "expense",
  frequentIds: string[],
): { featured: T[]; rest: T[] } {
  const ofType = all.filter((c) => c.kind === type && !c.systemKey);
  const position = new Map(frequentIds.map((id, i) => [id, i]));
  const ordered = [...ofType].sort((a, b) => {
    const pa = position.get(a.id);
    const pb = position.get(b.id);
    if (pa !== undefined && pb !== undefined) return pa - pb;
    if (pa !== undefined) return -1;
    if (pb !== undefined) return 1;
    return a.name.localeCompare(b.name, "es");
  });
  return { featured: ordered.slice(0, FEATURED_CATEGORIES), rest: ordered.slice(FEATURED_CATEGORIES) };
}

/** Every box with an amount becomes an entry; empty, zero and invalid boxes are left out. */
export function buildEntries(
  amounts: Record<string, string>,
  kindOf: Map<string, "income" | "expense">,
  accountIds: string[],
): SummaryEntry[] {
  const valid = new Set(accountIds);
  const entries: SummaryEntry[] = [];
  for (const [key, text] of Object.entries(amounts)) {
    const [accountId, categoryId] = key.split(":");
    const cents = parseAmount(text);
    const type = kindOf.get(categoryId);
    if (cents === null || !type || !valid.has(accountId)) continue;
    entries.push({ accountId, categoryId, type, amountCents: cents });
  }
  return entries;
}

export function summarizeEntries(entries: SummaryEntry[]) {
  let expenseCents = 0;
  let incomeCents = 0;
  for (const e of entries) {
    if (e.type === "expense") expenseCents += e.amountCents;
    else incomeCents += e.amountCents;
  }
  return { expenseCents, incomeCents, netCents: incomeCents - expenseCents };
}
