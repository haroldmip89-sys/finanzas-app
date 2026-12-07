import { and, asc, desc, eq, gte, isNull, lte, sql } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
import { budgets, categories, transactions } from "@/db/schema";
import type { Database } from "@/db/types";
import { addMonths, monthKeyRange } from "@/lib/dates";
import { AppError, PG_UNIQUE_VIOLATION, pgErrorCode } from "@/lib/errors";
import { budgetsBulkSchema, type BudgetsBulkInput } from "../schemas/budgets-bulk.schema";
import { assertExpenseCategory } from "@/modules/categories/services/category-guards";

import { budgetWindowMessage, isBudgetMonthAllowed } from "../budget-window";

import {
  budgetCreateSchema,
  budgetUpdateSchema,
  monthSchema,
  type BudgetCreateInput,
  type BudgetUpdateInput,
} from "../schemas/budget.schema";
import type {
  Budget,
  BudgetListItem,
  BudgetsOverview,
  UnbudgetedItem,
} from "../types/budget.types";

const NOT_FOUND_MESSAGE = "El presupuesto no existe.";
const DUPLICATE_MESSAGE = "Ya hay un presupuesto para esta categoría en este mes.";

function duplicateError(): AppError {
  return new AppError("CONFLICT", DUPLICATE_MESSAGE, { categoryId: DUPLICATE_MESSAGE });
}

/** Budgets can only be made from the first month of the app up to a few months ahead. */
function assertMonthAllowed(month: string, now: Date) {
  if (!isBudgetMonthAllowed(month, now)) {
    const message = budgetWindowMessage(now);
    throw new AppError("VALIDATION", message, { month: message });
  }
}

export function createBudgetsService(db: Database) {
  const owned = (userId: string, id: string) =>
    and(eq(budgets.userId, userId), eq(budgets.id, id));

  /**
   * The budgets of a month with what was spent in each category, the spending
   * of categories that have no budget, and the month totals.
   *
   * Spent = expenses of the category during the month, in every account (card
   * purchases count). Income, transfers and balance adjustments do not.
   */
  async function list(userId: string, monthInput: string): Promise<BudgetsOverview> {
    const month = monthSchema.parse(monthInput);
    const { from, to } = monthKeyRange(month);
    const previousFrom = monthKeyRange(addMonths(month, -1)).from;

    // Columns of the subquery are qualified by hand: inside it drizzle omits
    // the table prefix and an unqualified "category_id" would be ambiguous.
    const spent = sql<number>`coalesce((
      select sum("transactions"."amount_cents")
      from "transactions"
      where "transactions"."category_id" = "budgets"."category_id"
        and "transactions"."user_id" = "budgets"."user_id"
        and "transactions"."type" = 'expense'
        and "transactions"."date" >= ${from}::date
        and "transactions"."date" <= ${to}::date
    ), 0)::float8`;

    const rows: BudgetListItem[] = await db
      .select({
        id: budgets.id,
        categoryId: budgets.categoryId,
        categoryName: categories.name,
        categoryIcon: categories.icon,
        amountCents: budgets.amountCents,
        spentCents: spent,
      })
      .from(budgets)
      .innerJoin(categories, eq(categories.id, budgets.categoryId))
      .where(and(eq(budgets.userId, userId), eq(budgets.month, from)));

    // Most consumed first, then by name.
    const items = [...rows].sort(
      (a, b) =>
        b.spentCents / b.amountCents - a.spentCents / a.amountCents ||
        a.categoryName.localeCompare(b.categoryName, "es"),
    );

    const totalSpent = sql<number>`sum(${transactions.amountCents})::float8`;
    const unbudgeted: UnbudgetedItem[] = await db
      .select({
        categoryId: categories.id,
        categoryName: categories.name,
        categoryIcon: categories.icon,
        spentCents: totalSpent,
      })
      .from(transactions)
      .innerJoin(categories, eq(categories.id, transactions.categoryId))
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, "expense"),
          gte(transactions.date, from),
          lte(transactions.date, to),
          isNull(categories.systemKey),
          sql`not exists (
            select 1 from "budgets"
            where "budgets"."category_id" = "categories"."id"
              and "budgets"."user_id" = ${userId}
              and "budgets"."month" = ${from}::date
          )`,
        ),
      )
      .groupBy(categories.id)
      .orderBy(desc(totalSpent), asc(categories.name));

    const [{ count: previousCount }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(budgets)
      .where(and(eq(budgets.userId, userId), eq(budgets.month, previousFrom)));

    const budgetedCents = items.reduce((sum, i) => sum + i.amountCents, 0);
    const spentCents = items.reduce((sum, i) => sum + i.spentCents, 0);

    return {
      month,
      items,
      unbudgeted,
      totals: { budgetedCents, spentCents, remainingCents: budgetedCents - spentCents },
      previousMonthHasBudgets: previousCount > 0,
    };
  }

  async function create(userId: string, input: BudgetCreateInput, now: Date = new Date()): Promise<Budget> {
    const data = budgetCreateSchema.parse(input);
    assertMonthAllowed(data.month, now);
    await assertExpenseCategory(db, userId, data.categoryId, {
      notExpenseMessage: "Solo se presupuestan categorías de gasto.",
    });
    const { from } = monthKeyRange(data.month);

    const [existing] = await db
      .select({ id: budgets.id })
      .from(budgets)
      .where(
        and(
          eq(budgets.userId, userId),
          eq(budgets.categoryId, data.categoryId),
          eq(budgets.month, from),
        ),
      );
    if (existing) throw duplicateError();

    try {
      const [row] = await db
        .insert(budgets)
        .values({
          userId,
          categoryId: data.categoryId,
          month: from,
          amountCents: data.amountCents,
        })
        .returning();
      return row;
    } catch (error) {
      if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) throw duplicateError();
      throw error;
    }
  }

  async function update(
    userId: string,
    id: string,
    input: BudgetUpdateInput,
  ): Promise<Budget> {
    const data = budgetUpdateSchema.parse(input);
    const [row] = await db
      .update(budgets)
      .set({ amountCents: data.amountCents })
      .where(owned(userId, id))
      .returning();
    if (!row) throw new AppError("NOT_FOUND", NOT_FOUND_MESSAGE);
    return row;
  }

  async function remove(userId: string, id: string): Promise<void> {
    const rows = await db
      .delete(budgets)
      .where(owned(userId, id))
      .returning({ id: budgets.id });
    if (rows.length === 0) throw new AppError("NOT_FOUND", NOT_FOUND_MESSAGE);
  }

  /**
   * Copies the budgets of the previous month into this one, for active
   * categories that do not have one yet. Existing budgets are never touched;
   * ON CONFLICT DO NOTHING also makes repeated or concurrent calls safe.
   */
  async function copyFromPreviousMonth(
    userId: string,
    monthInput: string,
    now: Date = new Date(),
  ): Promise<{ created: number }> {
    const month = monthSchema.parse(monthInput);
    assertMonthAllowed(month, now);
    const { from } = monthKeyRange(month);
    const previousFrom = monthKeyRange(addMonths(month, -1)).from;

    const previous = await db
      .select({ categoryId: budgets.categoryId, amountCents: budgets.amountCents })
      .from(budgets)
      .innerJoin(categories, eq(categories.id, budgets.categoryId))
      .where(
        and(
          eq(budgets.userId, userId),
          eq(budgets.month, previousFrom),
          isNull(categories.archivedAt),
        ),
      );

    if (previous.length === 0) {
      throw new AppError("VALIDATION", "El mes anterior no tiene presupuestos para copiar.");
    }

    const created = await db
      .insert(budgets)
      .values(previous.map((p) => ({ userId, month: from, ...p })))
      .onConflictDoNothing()
      .returning({ id: budgets.id });

    return { created: created.length };
  }

  /**
   * Saves the whole "Presupuesto del mes" form in one transaction: the budgets
   * that do not exist are created and the ones that do are updated (a category has
   * one budget per month). If one category is not valid nothing is saved, and
   * saving the same form again gives the same result.
   */
  async function saveMany(
    userId: string,
    input: BudgetsBulkInput,
    now: Date = new Date(),
  ): Promise<{ saved: number; created: number }> {
    const data = budgetsBulkSchema.parse(input);
    assertMonthAllowed(data.month, now);
    const { from } = monthKeyRange(data.month);

    return db.transaction(async (tx) => {
      for (const entry of data.entries) {
        await assertExpenseCategory(tx, userId, entry.categoryId, {
          notExpenseMessage: "Solo se presupuestan categorías de gasto.",
        });
      }

      const existing = await tx
        .select({ categoryId: budgets.categoryId })
        .from(budgets)
        .where(and(eq(budgets.userId, userId), eq(budgets.month, from)));
      const existingIds = new Set(existing.map((row) => row.categoryId));

      await tx
        .insert(budgets)
        .values(data.entries.map((e) => ({ userId, month: from, categoryId: e.categoryId, amountCents: e.amountCents })))
        .onConflictDoUpdate({
          target: [budgets.userId, budgets.categoryId, budgets.month],
          set: { amountCents: sql`excluded.amount_cents`, updatedAt: new Date() },
        });

      return {
        saved: data.entries.length,
        created: data.entries.filter((e) => !existingIds.has(e.categoryId)).length,
      };
    });
  }

  return { list, create, update, remove, copyFromPreviousMonth, saveMany };
}

export const budgetsService = createBudgetsService(defaultDb);
