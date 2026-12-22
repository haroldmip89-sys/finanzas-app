import { getTableName } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// The real service imports Clerk's server client; the tests pass their own identity step.
vi.mock("@clerk/nextjs/server", () => ({ clerkClient: vi.fn() }));

import {
  accounts,
  avoidedPurchases,
  budgets,
  categories,
  entryBatches,
  goalContributions,
  goals,
  periodClosings,
  piggyMovements,
  transactions,
  transfers,
  userSettings,
} from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Database } from "@/db/types";
import { AppError } from "@/lib/errors";

import { IDENTITY_FAILED_MESSAGE } from "../constants/account-deletion";
import { USER_DATA_TABLES, createAccountDeletionService } from "./account-deletion.service";

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const USER_A = "user_a";
const USER_B = "user_b";

async function seed(t: TestDb, userId: string) {
  const [from] = await t.db.insert(accounts).values({ userId, name: "Efectivo", type: "cash", initialBalanceCents: 0 }).returning();
  const [to] = await t.db.insert(accounts).values({ userId, name: "Banco", type: "bank", initialBalanceCents: 0 }).returning();
  const [expense] = await t.db.insert(categories).values({ userId, name: "Comida", kind: "expense", icon: "utensils" }).returning();
  await t.db.insert(categories).values({ userId, name: "Ajuste", kind: "expense", icon: "tag", systemKey: "adjustment_expense" });
  await t.db.insert(transactions).values({
    userId,
    accountId: from.id,
    categoryId: expense.id,
    type: "expense",
    amountCents: 1000,
    date: "2026-12-01",
  });
  await t.db.insert(transfers).values({ userId, fromAccountId: from.id, toAccountId: to.id, amountCents: 500, date: "2026-12-01" });
  await t.db.insert(budgets).values({ userId, categoryId: expense.id, month: "2026-12-01", amountCents: 20000 });
  await t.db.insert(avoidedPurchases).values({ userId, amountCents: 8000, date: "2026-12-01" });
  const [goal] = await t.db.insert(goals).values({ userId, name: "Vacaciones", targetCents: 150000 }).returning();
  await t.db.insert(goalContributions).values({ userId, goalId: goal.id, amountCents: 10000, date: "2026-12-01" });
  await t.db.insert(entryBatches).values({ userId, idempotencyKey: crypto.randomUUID() });
  await t.db.insert(userSettings).values({ userId });
  await t.db.insert(periodClosings).values({
    userId,
    periodFrom: "2026-11-01",
    periodTo: "2026-11-30",
    startDay: 1,
    incomeCents: 100000,
    expenseCents: 60000,
    balanceCents: 40000,
  });
  await t.db.insert(piggyMovements).values({ userId, kind: "reserve", amountCents: 5000, date: "2026-12-01" });
}

async function rowsOf(t: TestDb, userId: string) {
  const counts: Record<string, number> = {};
  for (const table of USER_DATA_TABLES) {
    const rows = await t.client.query<{ n: number }>(
      `select count(*)::int as n from "${getTableName(table)}" where user_id = $1`,
      [userId],
    );
    counts[getTableName(table)] = rows.rows[0].n;
  }
  return counts;
}

describe("account deletion service", () => {
  let t: TestDb;
  const deleteIdentity = vi.fn<(userId: string) => Promise<void>>();
  let service: ReturnType<typeof createAccountDeletionService>;

  beforeAll(async () => {
    t = await createTestDb();
    service = createAccountDeletionService(t.db as unknown as Database, deleteIdentity);
  });

  afterAll(async () => {
    await t.client.close();
  });

  beforeEach(async () => {
    vi.clearAllMocks();
    deleteIdentity.mockResolvedValue(undefined);
    await t.client.exec(
      "TRUNCATE piggy_movements, period_closings, transactions, transfers, budgets, avoided_purchases, goal_contributions, entry_batches, goals, accounts, categories, user_settings RESTART IDENTITY CASCADE",
    );
  });

  it("covers every table of the database that has a user_id column", async () => {
    const result = await t.client.query<{ table_name: string }>(
      "select table_name from information_schema.columns where table_schema = 'public' and column_name = 'user_id'",
    );

    expect(result.rows.map((r) => r.table_name).sort()).toEqual(USER_DATA_TABLES.map((x) => getTableName(x)).sort());
  });

  it("deletes every row of the person in every table, system categories included", async () => {
    await seed(t, USER_A);
    expect(Object.values(await rowsOf(t, USER_A)).every((n) => n > 0)).toBe(true);

    await service.deleteAllData(USER_A);

    expect(Object.values(await rowsOf(t, USER_A)).every((n) => n === 0)).toBe(true);
  });

  it("leaves everything of other people untouched", async () => {
    await seed(t, USER_A);
    await seed(t, USER_B);
    const before = await rowsOf(t, USER_B);

    await service.deleteAllData(USER_A);

    expect(await rowsOf(t, USER_B)).toEqual(before);
  });

  it("is safe to repeat and to run for someone with no data", async () => {
    await seed(t, USER_A);

    await service.deleteAllData(USER_A);
    await expect(service.deleteAllData(USER_A)).resolves.toBeUndefined();
    await expect(service.deleteAllData("nobody")).resolves.toBeUndefined();
  });

  it("deletes the data and then the identity of the person", async () => {
    await seed(t, USER_A);

    await service.deleteAccount(USER_A);

    expect(deleteIdentity).toHaveBeenCalledWith(USER_A);
    expect(Object.values(await rowsOf(t, USER_A)).every((n) => n === 0)).toBe(true);
  });

  it("when the identity step fails, the data stays deleted, the message is safe and trying again works", async () => {
    await seed(t, USER_A);
    deleteIdentity.mockRejectedValueOnce(new Error("clerk said: secret details"));

    const error = await service.deleteAccount(USER_A).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).message).toBe(IDENTITY_FAILED_MESSAGE);
    expect((error as AppError).message).not.toContain("secret");
    expect(Object.values(await rowsOf(t, USER_A)).every((n) => n === 0)).toBe(true);

    await expect(service.deleteAccount(USER_A)).resolves.toBeUndefined();
    expect(deleteIdentity).toHaveBeenCalledTimes(2);
  });
});
