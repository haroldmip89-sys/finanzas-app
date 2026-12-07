import { and, eq } from "drizzle-orm";

import { categories } from "@/db/schema";
import type { Database } from "@/db/types";
import { AppError } from "@/lib/errors";

type ExpenseCategoryOptions = {
  /** Message when the category is an income one; each feature words it its own way. */
  notExpenseMessage: string;
  /** A category the record already uses: it is accepted even if it was archived since. */
  keepId?: string | null;
};

const NOT_FOUND_MESSAGE = "La categoría no existe.";
const ARCHIVED_MESSAGE = "La categoría está archivada.";

/**
 * Checks the category a record points to: it must belong to the user, be an
 * expense category, not be a system one (balance adjustments) and not be
 * archived (unless the record already uses it). Throws a field error on
 * `categoryId`. Shared by the features that take an expense category.
 */
export async function assertExpenseCategory(
  db: Database,
  userId: string,
  categoryId: string,
  { notExpenseMessage, keepId }: ExpenseCategoryOptions,
): Promise<void> {
  const [category] = await db
    .select({
      kind: categories.kind,
      archivedAt: categories.archivedAt,
      systemKey: categories.systemKey,
    })
    .from(categories)
    .where(and(eq(categories.userId, userId), eq(categories.id, categoryId)));

  let message: string | undefined;
  if (!category || category.systemKey) message = NOT_FOUND_MESSAGE;
  else if (category.kind !== "expense") message = notExpenseMessage;
  else if (category.archivedAt && categoryId !== keepId) message = ARCHIVED_MESSAGE;

  if (message) {
    throw new AppError("VALIDATION", "Revisa los datos ingresados.", { categoryId: message });
  }
}
