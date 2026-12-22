import { eq, sql, type SQL } from "drizzle-orm";

import { categories, transactions } from "@/db/schema";
import type { Database } from "@/db/types";

export type TransactionAggregate = { total: number; incomeCents: number; expenseCents: number };

/**
 * Count, income and expense of the transactions that match a condition, in one query.
 * Balance adjustments (system categories) are not income or expense: they are left out of
 * the totals. It is the one calculation behind the list of movements and the closing of a period.
 */
export async function aggregateTransactions(db: Database, where: SQL | undefined): Promise<TransactionAggregate> {
  const [aggregate] = await db
    .select({
      total: sql<number>`count(*)::int`,
      incomeCents: sql<number>`coalesce(sum(case when ${transactions.type} = 'income' and ${categories.systemKey} is null then ${transactions.amountCents} else 0 end), 0)::float8`,
      expenseCents: sql<number>`coalesce(sum(case when ${transactions.type} = 'expense' and ${categories.systemKey} is null then ${transactions.amountCents} else 0 end), 0)::float8`,
    })
    .from(transactions)
    .innerJoin(categories, eq(categories.id, transactions.categoryId))
    .where(where);
  return aggregate;
}
