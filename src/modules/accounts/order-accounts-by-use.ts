import type { AccountUsage } from "./types/account.types";

/** Accounts ordered by how much they are used (most first), then by name; unknown ones count as unused. */
export function orderAccountsByUse<T extends { id: string; name: string }>(accounts: T[], usage: AccountUsage[]): T[] {
  const uses = new Map(usage.map((u) => [u.accountId, u.uses] as const));
  return [...accounts].sort(
    (a, b) => (uses.get(b.id) ?? 0) - (uses.get(a.id) ?? 0) || a.name.localeCompare(b.name, "es"),
  );
}
