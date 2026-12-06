import { and, desc, eq, gte, isNull, lte, or, sql } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
import { avoidedPurchases, categories, transactions } from "@/db/schema";
import type { Database } from "@/db/types";
import { addDays } from "@/lib/dates";
import { AppError } from "@/lib/errors";
import { compareTrend, groupTopCategories, toDailySeries } from "@/modules/dashboard/dashboard-math";

import { WEEKLY_TOP_CATEGORIES } from "../constants/weekly-limits";
import { weekStartSchema } from "../schemas/weekly.schema";
import type { WeeklySummary } from "../types/weekly.types";
import { isFutureWeek, weekComparisonRanges, type DateRange } from "../weekly-math";

/**
 * The week of the user in one summary: spending against the week before,
 * income, top categories and avoided purchases. Reads only: nothing here
 * changes data. Balance adjustments (system categories) and transfers, card
 * payments included, are not spending.
 */
export function createWeeklySummaryService(db: Database) {
  const isSpending = (userId: string) =>
    and(
      eq(transactions.userId, userId),
      eq(transactions.type, "expense"),
      isNull(categories.systemKey),
    );
  const within = (range: DateRange) =>
    and(gte(transactions.date, range.from), lte(transactions.date, range.to));

  async function summary(
    userId: string,
    weekStartInput: string,
    now: Date = new Date(),
  ): Promise<WeeklySummary> {
    const weekStart = weekStartSchema.parse(weekStartInput);
    if (isFutureWeek(weekStart, now)) {
      throw new AppError("VALIDATION", "Esa semana aún no empieza.", {
        weekStart: "Esa semana aún no empieza.",
      });
    }
    const { current, previous, days, isCurrentWeek } = weekComparisonRanges(weekStart, now);

    const day = sql<string>`${transactions.date}::text`;
    const spent = sql<number>`sum(${transactions.amountCents})::float8`;

    const dailyRows = await db
      .select({ date: day, cents: spent })
      .from(transactions)
      .innerJoin(categories, eq(categories.id, transactions.categoryId))
      .where(and(isSpending(userId), or(within(current), within(previous))))
      .groupBy(day);

    const byCategory = await db
      .select({ name: categories.name, cents: spent })
      .from(transactions)
      .innerJoin(categories, eq(categories.id, transactions.categoryId))
      .where(and(isSpending(userId), within(current)))
      .groupBy(categories.id)
      .orderBy(desc(spent), categories.name);

    const [income] = await db
      .select({ cents: sql<number>`coalesce(sum(${transactions.amountCents}), 0)::float8` })
      .from(transactions)
      .innerJoin(categories, eq(categories.id, transactions.categoryId))
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, "income"),
          isNull(categories.systemKey),
          within(current),
        ),
      );

    const avoidedRows = await db
      .select({
        status: avoidedPurchases.status,
        count: sql<number>`count(*)::int`,
        cents: sql<number>`coalesce(sum(${avoidedPurchases.amountCents}), 0)::float8`,
      })
      .from(avoidedPurchases)
      .where(
        and(
          eq(avoidedPurchases.userId, userId),
          gte(avoidedPurchases.date, current.from),
          lte(avoidedPurchases.date, current.to),
        ),
      )
      .groupBy(avoidedPurchases.status);
    const avoided = (status: "avoided" | "postponed") =>
      avoidedRows.find((r) => r.status === status) ?? { count: 0, cents: 0 };

    const currentDaily = toDailySeries(dailyRows, current.from, days);
    const previousDaily = toDailySeries(dailyRows, previous.from, days);
    const trend = compareTrend(currentDaily, previousDaily);
    const incomeCents = income?.cents ?? 0;

    return {
      weekStart,
      weekEnd: addDays(weekStart, 6),
      isCurrentWeek,
      days,
      currentDaily,
      previousDaily,
      currentCents: trend.currentCents,
      previousCents: trend.previousCents,
      diffCents: trend.diffCents,
      pct: trend.pct,
      incomeCents,
      netCents: incomeCents - trend.currentCents,
      categories: groupTopCategories(byCategory, WEEKLY_TOP_CATEGORIES),
      avoided: {
        count: avoided("avoided").count,
        cents: avoided("avoided").cents,
        postponedCount: avoided("postponed").count,
        postponedCents: avoided("postponed").cents,
      },
    };
  }

  return { summary };
}

export const weeklySummaryService = createWeeklySummaryService(defaultDb);
