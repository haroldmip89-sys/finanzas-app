import type { periodClosings } from "@/db/schema";

export type ClosingRow = typeof periodClosings.$inferSelect;

/** A closing with the part of the balance that was not reserved (derived, never stored). */
export type ClosingItem = ClosingRow & { unreservedCents: number };

export type PendingPeriod = { from: string; to: string };

/** The oldest period that is waiting to be closed, with the result of its movements. */
export type NextClosing = PendingPeriod & { incomeCents: number; expenseCents: number; balanceCents: number };

export type PendingClosings = { pendingCount: number; next: NextClosing | null };

export type ClosingNotices = { items: ClosingItem[]; unseenCount: number };
