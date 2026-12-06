import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { accounts, avoidedPurchases, categories, transactions, transfers } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Database } from "@/db/types";
import { AppError } from "@/lib/errors";

import { createWeeklySummaryService } from "./weekly-summary.service";

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const USER_A = "user_a";
const USER_B = "user_b";
// Thursday 3 Dec 2026 in Lima; its week starts on Monday 30 Nov.
const NOW = new Date("2026-12-03T15:00:00Z");
const WEEK = "2026-11-30";

async function expectAppError(promise: Promise<unknown>, code: string) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).code).toBe(code);
    return error as AppError;
  }
  throw new Error(`Expected AppError ${code}`);
}

describe("weekly summary service", () => {
  let t: TestDb;
  let service: ReturnType<typeof createWeeklySummaryService>;

  beforeAll(async () => {
    t = await createTestDb();
    service = createWeeklySummaryService(t.db as unknown as Database);
  });

  afterAll(async () => {
    await t.client.close();
  });

  beforeEach(async () => {
    await t.client.exec(
      "TRUNCATE avoided_purchases, goal_contributions, goals, budgets, transactions, transfers, categories, accounts RESTART IDENTITY CASCADE",
    );
  });

  async function seedAccount(userId = USER_A, name = "BBVA") {
    const [row] = await t.db.insert(accounts).values({ userId, name, type: "bank" }).returning();
    return row;
  }

  async function seedCategory(
    userId = USER_A,
    name = "Comida",
    kind: "income" | "expense" = "expense",
    systemKey: "adjustment_expense" | "adjustment_income" | null = null,
  ) {
    const [row] = await t.db
      .insert(categories)
      .values({ userId, name, kind, icon: "utensils", systemKey })
      .returning();
    return row;
  }

  async function add(
    accountId: string,
    categoryId: string,
    cents: number,
    date: string,
    type: "income" | "expense" = "expense",
    userId = USER_A,
  ) {
    await t.db
      .insert(transactions)
      .values({ userId, accountId, categoryId, type, amountCents: cents, date });
  }

  async function avoid(cents: number, date: string, status: "avoided" | "postponed" = "avoided", userId = USER_A) {
    await t.db.insert(avoidedPurchases).values({ userId, amountCents: cents, date, status });
  }

  it("is empty for a user without data", async () => {
    const result = await service.summary(USER_A, WEEK, NOW);

    expect(result).toMatchObject({
      weekStart: WEEK,
      weekEnd: "2026-12-06",
      isCurrentWeek: true,
      days: 4,
      currentDaily: [0, 0, 0, 0],
      previousDaily: [0, 0, 0, 0],
      currentCents: 0,
      previousCents: 0,
      diffCents: 0,
      pct: null,
      incomeCents: 0,
      netCents: 0,
      categories: [],
      avoided: { count: 0, cents: 0, postponedCount: 0, postponedCents: 0 },
    });
  });

  it("adds the week so far and the week before up to the same weekday", async () => {
    const acc = await seedAccount();
    const food = await seedCategory();
    await add(acc.id, food.id, 1000, "2026-11-30"); // Monday
    await add(acc.id, food.id, 2000, "2026-12-03"); // Thursday (today)
    await add(acc.id, food.id, 500, "2026-11-23"); // previous Monday
    await add(acc.id, food.id, 700, "2026-11-26"); // previous Thursday
    // Left out: later than the compared weekday and in the future.
    await add(acc.id, food.id, 9999, "2026-11-27");
    await add(acc.id, food.id, 8888, "2026-12-04");
    // Two weeks back.
    await add(acc.id, food.id, 7777, "2026-11-20");

    const result = await service.summary(USER_A, WEEK, NOW);

    expect(result.currentDaily).toEqual([1000, 0, 0, 2000]);
    expect(result.previousDaily).toEqual([500, 0, 0, 700]);
    expect(result).toMatchObject({ currentCents: 3000, previousCents: 1200, diffCents: 1800, pct: 150 });
  });

  it("compares a past week whole against the one before", async () => {
    const acc = await seedAccount();
    const food = await seedCategory();
    await add(acc.id, food.id, 1000, "2026-11-22"); // Sunday of two weeks back: not compared
    await add(acc.id, food.id, 400, "2026-11-29"); // Sunday of the week before: compared
    const later = new Date("2026-12-10T15:00:00Z");

    const result = await service.summary(USER_A, WEEK, later);

    expect(result).toMatchObject({ isCurrentWeek: false, days: 7, currentCents: 0 });
    expect(result.currentDaily).toHaveLength(7);
    expect(result.previousCents).toBe(400);
  });

  it("has no percentage when the week before had no spending", async () => {
    const acc = await seedAccount();
    const food = await seedCategory();
    await add(acc.id, food.id, 1000, "2026-12-01");

    const result = await service.summary(USER_A, WEEK, NOW);

    expect(result.pct).toBeNull();
    expect(result.diffCents).toBe(1000);
  });

  it("does not count balance adjustments or transfers, card payments included", async () => {
    const acc = await seedAccount();
    const other = await seedAccount(USER_A, "Tarjeta");
    const food = await seedCategory();
    const adjustment = await seedCategory(USER_A, "Ajuste", "expense", "adjustment_expense");
    const incomeAdjustment = await seedCategory(USER_A, "Ajuste+", "income", "adjustment_income");
    await add(acc.id, food.id, 1000, "2026-12-01");
    await add(acc.id, adjustment.id, 4000, "2026-12-01");
    await add(acc.id, incomeAdjustment.id, 6000, "2026-12-01", "income");
    await t.db.insert(transfers).values({
      userId: USER_A,
      fromAccountId: acc.id,
      toAccountId: other.id,
      amountCents: 5000,
      date: "2026-12-01",
    });

    const result = await service.summary(USER_A, WEEK, NOW);

    expect(result.currentCents).toBe(1000);
    expect(result.incomeCents).toBe(0);
    expect(result.categories.map((c) => c.name)).toEqual(["Comida"]);
  });

  it("computes income and the net result of the week", async () => {
    const acc = await seedAccount();
    const food = await seedCategory();
    const salary = await seedCategory(USER_A, "Sueldo", "income");
    await add(acc.id, salary.id, 300000, "2026-12-02", "income");
    await add(acc.id, food.id, 120000, "2026-12-01");
    await add(acc.id, salary.id, 99999, "2026-11-25", "income"); // previous week: not counted

    const result = await service.summary(USER_A, WEEK, NOW);

    expect(result.incomeCents).toBe(300000);
    expect(result.netCents).toBe(180000);
  });

  it("has a negative net when the week spends more than it earns", async () => {
    const acc = await seedAccount();
    const food = await seedCategory();
    await add(acc.id, food.id, 2500, "2026-12-01");

    expect((await service.summary(USER_A, WEEK, NOW)).netCents).toBe(-2500);
  });

  it("groups the categories of the week: the biggest ones and the rest as Otros", async () => {
    const acc = await seedAccount();
    for (const [name, cents] of [
      ["A", 5000],
      ["B", 4000],
      ["C", 3000],
      ["D", 2000],
      ["E", 1000],
    ] as const) {
      const category = await seedCategory(USER_A, name);
      await add(acc.id, category.id, cents, "2026-12-01");
    }
    const old = await seedCategory(USER_A, "Vieja");
    await add(acc.id, old.id, 99999, "2026-11-24"); // previous week

    const result = await service.summary(USER_A, WEEK, NOW);

    expect(result.categories.map((c) => [c.name, c.cents])).toEqual([
      ["A", 5000],
      ["B", 4000],
      ["C", 3000],
      ["Otros", 3000],
    ]);
    expect(result.categories.reduce((sum, c) => sum + c.cents, 0)).toBe(result.currentCents);
  });

  it("counts avoided purchases of the week and keeps the postponed ones apart", async () => {
    await avoid(8990, "2026-12-01");
    await avoid(2000, "2026-12-03");
    await avoid(5000, "2026-12-02", "postponed");
    await avoid(7000, "2026-11-25"); // previous week
    await avoid(1111, "2026-12-04"); // after today

    const result = await service.summary(USER_A, WEEK, NOW);

    expect(result.avoided).toEqual({ count: 2, cents: 10990, postponedCount: 1, postponedCents: 5000 });
  });

  it("never shows the data of another user", async () => {
    const acc = await seedAccount(USER_B);
    const food = await seedCategory(USER_B);
    const salary = await seedCategory(USER_B, "Sueldo", "income");
    await add(acc.id, food.id, 1000, "2026-12-01", "expense", USER_B);
    await add(acc.id, salary.id, 5000, "2026-12-01", "income", USER_B);
    await avoid(3000, "2026-12-01", "avoided", USER_B);

    const result = await service.summary(USER_A, WEEK, NOW);

    expect(result).toMatchObject({ currentCents: 0, incomeCents: 0, categories: [] });
    expect(result.avoided.count).toBe(0);
  });

  it("rejects a day that is not a Monday and a week that has not started", async () => {
    await expect(service.summary(USER_A, "2026-12-01", NOW)).rejects.toThrow("lunes");
    const future = await expectAppError(service.summary(USER_A, "2026-12-07", NOW), "VALIDATION");
    expect(future.fieldErrors).toHaveProperty("weekStart");
  });

  it("does not change any data", async () => {
    const acc = await seedAccount();
    const food = await seedCategory();
    await add(acc.id, food.id, 1000, "2026-12-01");
    const count = async () =>
      (await t.client.query<{ n: number }>("select count(*)::int as n from transactions")).rows[0].n;
    const before = await count();

    await service.summary(USER_A, WEEK, NOW);

    expect(await count()).toBe(before);
  });
});
