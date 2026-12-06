import { and, eq, inArray } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
import { accounts, categories, entryBatches, transactions } from "@/db/schema";
import type { Database } from "@/db/types";
import { AppError } from "@/lib/errors";

import { BATCH_MESSAGES } from "../constants/entry-batch";
import {
  entryBatchSchema,
  type EntryBatchEntry,
  type EntryBatchInput,
  type EntryBatchResult,
} from "../schemas/entry-batch.schema";

function totals(entries: EntryBatchEntry[]) {
  let expenseCents = 0;
  let incomeCents = 0;
  for (const e of entries) {
    if (e.type === "expense") expenseCents += e.amountCents;
    else incomeCents += e.amountCents;
  }
  return { expenseCents, incomeCents };
}

function invalid(field: string, message: string): AppError {
  return new AppError("VALIDATION", "Revisa los datos ingresados.", { [field]: message });
}

/**
 * Saves a whole "resumen del día" at once: every entry becomes an ordinary
 * transaction, all in one database transaction, so either all of them exist or
 * none does. The same key can only be saved once.
 */
export function createEntryBatchService(db: Database) {
  async function create(userId: string, input: EntryBatchInput): Promise<EntryBatchResult> {
    const data = entryBatchSchema.parse(input);

    return db.transaction(async (tx) => {
      // Claim the key first: a repeat finds it taken and creates nothing.
      const claimed = await tx
        .insert(entryBatches)
        .values({ userId, idempotencyKey: data.idempotencyKey })
        .onConflictDoNothing()
        .returning({ key: entryBatches.idempotencyKey });
      if (claimed.length === 0) {
        return { created: 0, ...totals(data.entries), replayed: true };
      }

      // Accounts and categories are checked once for the whole batch.
      const accountIds = [...new Set(data.entries.map((e) => e.accountId))];
      const ownedAccounts = await tx
        .select({ id: accounts.id, archivedAt: accounts.archivedAt })
        .from(accounts)
        .where(and(eq(accounts.userId, userId), inArray(accounts.id, accountIds)));
      const activeAccounts = new Set(ownedAccounts.filter((a) => !a.archivedAt).map((a) => a.id));
      if (accountIds.some((id) => !activeAccounts.has(id))) {
        throw invalid("entries", BATCH_MESSAGES.invalidAccount);
      }

      const categoryIds = [...new Set(data.entries.map((e) => e.categoryId))];
      const ownedCategories = await tx
        .select({
          id: categories.id,
          kind: categories.kind,
          archivedAt: categories.archivedAt,
          systemKey: categories.systemKey,
        })
        .from(categories)
        .where(and(eq(categories.userId, userId), inArray(categories.id, categoryIds)));
      const usable = new Map(
        ownedCategories.filter((c) => !c.archivedAt && !c.systemKey).map((c) => [c.id, c.kind]),
      );
      if (data.entries.some((e) => usable.get(e.categoryId) !== e.type)) {
        throw invalid("entries", BATCH_MESSAGES.invalidCategory);
      }

      await tx.insert(transactions).values(
        data.entries.map((e) => ({
          userId,
          accountId: e.accountId,
          categoryId: e.categoryId,
          type: e.type,
          amountCents: e.amountCents,
          date: data.date,
        })),
      );

      return { created: data.entries.length, ...totals(data.entries), replayed: false };
    });
  }

  return { create };
}

export const entryBatchService = createEntryBatchService(defaultDb);
