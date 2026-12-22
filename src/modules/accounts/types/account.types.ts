import type { accounts } from "@/db/schema";

export type Account = typeof accounts.$inferSelect;
export type AccountType = Account["type"];

/** An account with its current balance (initial + income - expense). */
export type AccountWithBalance = Account & { balanceCents: number };

/** How many movements and transfers an account had lately (to order the pickers). */
export type AccountUsage = { accountId: string; uses: number };
