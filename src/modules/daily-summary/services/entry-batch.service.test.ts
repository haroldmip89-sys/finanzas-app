import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { accounts, categories, entryBatches, transactions, transfers } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Database } from "@/db/types";
import { AppError } from "@/lib/errors";
import { createAccountsService } from "@/modules/accounts/services/accounts.service";
import { createBudgetsService } from "@/modules/budgets/services/budgets.service";

import { createEntryBatchService } from "./entry-batch.service";

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const USER_A = "user_a";
const USER_B = "user_b";
const KEY = "11111111-1111-4111-8111-111111111111";
const KEY_2 = "22222222-2222-4222-8222-222222222222";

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

describe("entry batch service", () => {
  let t: TestDb;
  let service: ReturnType<typeof createEntryBatchService>;

  beforeAll(async () => {
    t = await createTestDb();
    service = createEntryBatchService(t.db as unknown as Database);
  });

  afterAll(async () => {
    await t.client.close();
  });

  beforeEach(async () => {
    await t.client.exec(
      "TRUNCATE entry_batches, avoided_purchases, budgets, transactions, transfers, categories, accounts RESTART IDENTITY CASCADE",
    );
  });

  async function seedAccount(userId = USER_A, name = "BCP", extra: { archivedAt?: Date } = {}) {
    const [row] = await t.db.insert(accounts).values({ userId, name, type: "bank", ...extra }).returning();
    return row;
  }

  async function seedCategory(
    userId = USER_A,
    name = "Comida",
    kind: "income" | "expense" = "expense",
    extra: { systemKey?: "adjustment_expense" | "adjustment_income"; archivedAt?: Date } = {},
  ) {
    const [row] = await t.db.insert(categories).values({ userId, name, kind, icon: "utensils", ...extra }).returning();
    return row;
  }

  const entry = (
    accountId: string,
    categoryId: string,
    amountCents: number,
    type: "income" | "expense" = "expense",
  ) => ({ accountId, categoryId, type, amountCents });

  const batch = (entries: ReturnType<typeof entry>[], extra: Record<string, unknown> = {}) => ({
    idempotencyKey: KEY,
    date: "2026-11-15",
    entries,
    ...extra,
  });

  const allTransactions = () => t.db.select().from(transactions);

  describe("saving", () => {
    it("creates one ordinary transaction per entry with the shared date", async () => {
      const bcp = await seedAccount();
      const food = await seedCategory();
      const salary = await seedCategory(USER_A, "Sueldo", "income");

      const result = await service.create(
        USER_A,
        batch([entry(bcp.id, food.id, 1850), entry(bcp.id, food.id, 4200), entry(bcp.id, salary.id, 100000, "income")]),
      );

      expect(result).toEqual({ created: 3, expenseCents: 6050, incomeCents: 100000, replayed: false });
      const rows = await allTransactions();
      expect(rows).toHaveLength(3);
      expect(rows.every((r) => r.date === "2026-11-15" && r.userId === USER_A)).toBe(true);
      expect(rows.map((r) => [r.type, r.amountCents]).sort()).toEqual([
        ["expense", 1850],
        ["expense", 4200],
        ["income", 100000],
      ]);
    });

    it("spreads the entries over several accounts", async () => {
      const bcp = await seedAccount(USER_A, "BCP");
      const yape = await seedAccount(USER_A, "Yape");
      const food = await seedCategory();

      await service.create(USER_A, batch([entry(bcp.id, food.id, 1000), entry(yape.id, food.id, 500)]));

      const rows = await allTransactions();
      expect(rows.filter((r) => r.accountId === bcp.id)).toHaveLength(1);
      expect(rows.filter((r) => r.accountId === yape.id)).toHaveLength(1);
    });

    it("changes the balance of each account and the budget spending, like single movements", async () => {
      const bcp = await seedAccount();
      const food = await seedCategory();
      const salary = await seedCategory(USER_A, "Sueldo", "income");
      const db = t.db as unknown as Database;
      await createBudgetsService(db).create(USER_A, { categoryId: food.id, month: "2026-11", amountCents: 50000 });

      await service.create(USER_A, batch([entry(bcp.id, food.id, 12000), entry(bcp.id, salary.id, 30000, "income")]));

      const [account] = await createAccountsService(db).list(USER_A);
      expect(account.balanceCents).toBe(30000 - 12000);
      const overview = await createBudgetsService(db).list(USER_A, "2026-11");
      expect(overview.items[0].spentCents).toBe(12000);
      // Income does not raise the budget.
      expect(overview.totals.budgetedCents).toBe(50000);
    });

    it("never creates transfers or balance adjustments", async () => {
      const bcp = await seedAccount();
      const food = await seedCategory();

      await service.create(USER_A, batch([entry(bcp.id, food.id, 1000)]));

      expect(await t.db.select().from(transfers)).toHaveLength(0);
      const system = await t.db.select().from(categories);
      expect(system.every((c) => c.systemKey === null)).toBe(true);
    });
  });

  describe("all or nothing", () => {
    it("saves nothing when one entry has a category of the wrong type", async () => {
      const bcp = await seedAccount();
      const food = await seedCategory();
      const salary = await seedCategory(USER_A, "Sueldo", "income");

      // Valid expense plus an expense that points to an income category.
      const error = await expectAppError(
        service.create(USER_A, batch([entry(bcp.id, food.id, 1000), entry(bcp.id, salary.id, 500, "expense")])),
        "VALIDATION",
      );

      expect(error.fieldErrors).toHaveProperty("entries");
      expect(await allTransactions()).toHaveLength(0);
    });

    it("does not use up the key when the batch is rejected: the corrected one saves", async () => {
      const bcp = await seedAccount();
      const food = await seedCategory();
      const salary = await seedCategory(USER_A, "Sueldo", "income");

      await expectAppError(service.create(USER_A, batch([entry(bcp.id, salary.id, 500, "expense")])), "VALIDATION");
      expect(await t.db.select().from(entryBatches)).toHaveLength(0);

      const result = await service.create(USER_A, batch([entry(bcp.id, food.id, 500)]));

      expect(result.replayed).toBe(false);
      expect(await allTransactions()).toHaveLength(1);
    });

    it("rejects accounts and categories of another user, archived or system ones", async () => {
      const mine = await seedAccount();
      const food = await seedCategory();
      const theirAccount = await seedAccount(USER_B, "Otra");
      const theirCategory = await seedCategory(USER_B, "Ajena");
      const archivedAccount = await seedAccount(USER_A, "Vieja", { archivedAt: new Date() });
      const archivedCategory = await seedCategory(USER_A, "Antigua", "expense", { archivedAt: new Date() });
      const system = await seedCategory(USER_A, "Ajuste", "expense", { systemKey: "adjustment_expense" });

      const bad = [
        entry(theirAccount.id, food.id, 100),
        entry(mine.id, theirCategory.id, 100),
        entry(archivedAccount.id, food.id, 100),
        entry(mine.id, archivedCategory.id, 100),
        entry(mine.id, system.id, 100),
        entry("99999999-9999-4999-8999-999999999999", food.id, 100),
        entry(mine.id, "99999999-9999-4999-8999-999999999999", 100),
      ];
      for (const [i, one] of bad.entries()) {
        const key = `aaaaaaaa-aaaa-4aaa-8aaa-${String(i).padStart(12, "0")}`;
        await expectAppError(service.create(USER_A, batch([entry(mine.id, food.id, 50), one], { idempotencyKey: key })), "VALIDATION");
      }

      expect(await allTransactions()).toHaveLength(0);
      expect(await t.db.select().from(entryBatches)).toHaveLength(0);
    });

    it("rejects an empty batch, a zero amount and more than 100 entries", async () => {
      const bcp = await seedAccount();
      const food = await seedCategory();

      await expect(service.create(USER_A, batch([]))).rejects.toBeDefined();
      await expect(service.create(USER_A, batch([entry(bcp.id, food.id, 0)]))).rejects.toBeDefined();
      await expect(
        service.create(USER_A, batch(Array.from({ length: 101 }, () => entry(bcp.id, food.id, 100)))),
      ).rejects.toBeDefined();
      expect(await allTransactions()).toHaveLength(0);
    });

    it("saves exactly 100 entries", async () => {
      const bcp = await seedAccount();
      const food = await seedCategory();

      const result = await service.create(
        USER_A,
        batch(Array.from({ length: 100 }, () => entry(bcp.id, food.id, 100))),
      );

      expect(result.created).toBe(100);
    });
  });

  describe("no duplicates", () => {
    it("a repeat with the same key creates nothing and answers as saved", async () => {
      const bcp = await seedAccount();
      const food = await seedCategory();
      const input = batch([entry(bcp.id, food.id, 1850)]);

      const first = await service.create(USER_A, input);
      const again = await service.create(USER_A, input);

      expect(first.replayed).toBe(false);
      expect(again).toEqual({ created: 0, expenseCents: 1850, incomeCents: 0, replayed: true });
      expect(await allTransactions()).toHaveLength(1);
    });

    it("two simultaneous submissions with the same key create the entries once", async () => {
      const bcp = await seedAccount();
      const food = await seedCategory();
      const input = batch([entry(bcp.id, food.id, 700), entry(bcp.id, food.id, 300)]);

      const results = await Promise.allSettled([service.create(USER_A, input), service.create(USER_A, input)]);

      expect(results.every((r) => r.status === "fulfilled")).toBe(true);
      expect(await allTransactions()).toHaveLength(2);
    });

    it("a new key is a new summary", async () => {
      const bcp = await seedAccount();
      const food = await seedCategory();

      await service.create(USER_A, batch([entry(bcp.id, food.id, 1000)]));
      await service.create(USER_A, batch([entry(bcp.id, food.id, 1000)], { idempotencyKey: KEY_2 }));

      expect(await allTransactions()).toHaveLength(2);
    });

    it("keys of different users do not collide", async () => {
      const mine = await seedAccount(USER_A);
      const theirs = await seedAccount(USER_B, "Otra");
      const foodA = await seedCategory(USER_A);
      const foodB = await seedCategory(USER_B);

      await service.create(USER_A, batch([entry(mine.id, foodA.id, 100)]));
      const other = await service.create(USER_B, batch([entry(theirs.id, foodB.id, 100)]));

      expect(other.replayed).toBe(false);
      expect(await allTransactions()).toHaveLength(2);
    });
  });
});
