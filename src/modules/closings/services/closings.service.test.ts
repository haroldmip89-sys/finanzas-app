import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { accounts, categories, periodClosings, piggyMovements, transactions, transfers, userSettings } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Database } from "@/db/types";
import { AppError } from "@/lib/errors";
import { createPiggyService } from "@/modules/piggy/services/piggy.service";
import { createTransfersService } from "@/modules/transfers/services/transfers.service";

import { createClosingsService } from "./closings.service";

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const USER_A = "user_a";
const USER_B = "user_b";
// Today: 5 January 2027. With the start day 1, December 2026 is finished and January is not.
const NOW = new Date("2027-01-05T15:00:00Z");
const ON_DAY = new Date("2026-11-15T15:00:00Z");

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

describe("closings service", () => {
  let t: TestDb;
  let closings: ReturnType<typeof createClosingsService>;
  let piggy: ReturnType<typeof createPiggyService>;
  let transfersService: ReturnType<typeof createTransfersService>;

  beforeAll(async () => {
    t = await createTestDb();
    const db = t.db as unknown as Database;
    closings = createClosingsService(db);
    piggy = createPiggyService(db);
    transfersService = createTransfersService(db);
  });

  afterAll(async () => {
    await t.client.close();
  });

  beforeEach(async () => {
    await t.client.exec(
      "TRUNCATE piggy_movements, period_closings, transactions, transfers, user_settings, categories, accounts RESTART IDENTITY CASCADE",
    );
  });

  async function seed(userId = USER_A, balance = 100000) {
    const [source] = await t.db.insert(accounts).values({ userId, name: "BCP", type: "bank", initialBalanceCents: balance }).returning();
    const [savings] = await t.db.insert(accounts).values({ userId, name: "Ahorros", type: "bank" }).returning();
    const [income] = await t.db.insert(categories).values({ userId, name: "Sueldo", kind: "income", icon: "tag" }).returning();
    const [expense] = await t.db.insert(categories).values({ userId, name: "Comida", kind: "expense", icon: "tag" }).returning();
    const [adjust] = await t.db.insert(categories).values({ userId, name: "Ajuste", kind: "expense", icon: "tag", systemKey: "adjustment_expense" }).returning();
    return { source, savings, income, expense, adjust };
  }

  const move = (userId: string, accountId: string, categoryId: string, type: "income" | "expense", amountCents: number, date: string) =>
    t.db.insert(transactions).values({ userId, accountId, categoryId, type, amountCents, date });

  async function enable(userId = USER_A, options: { piggy?: string; virtual?: boolean; startDay?: number } = {}) {
    await piggy.save(
      userId,
      options.virtual
        ? { piggyEnabled: true, piggyKind: "virtual", piggyAccountId: null, closingEnabled: true }
        : { piggyEnabled: Boolean(options.piggy), piggyAccountId: options.piggy ?? null, closingEnabled: true },
      ON_DAY,
    );
    if (options.startDay) await t.db.update(userSettings).set({ periodStartDay: options.startDay });
  }

  describe("pending periods", () => {
    it("has none while the history is off", async () => {
      expect(await closings.pendingPeriods(USER_A, NOW)).toEqual([]);
      expect(await closings.pending(USER_A, NOW)).toEqual({ pendingCount: 0, next: null });
    });

    it("offers the finished periods since the day it was turned on, oldest first, and not the current one", async () => {
      await enable();

      expect(await closings.pendingPeriods(USER_A, NOW)).toEqual([
        { from: "2026-11-01", to: "2026-11-30" },
        { from: "2026-12-01", to: "2026-12-31" },
      ]);
    });

    it("does not go back before the day it was turned on", async () => {
      await piggy.save(USER_A, { piggyEnabled: false, piggyAccountId: null, closingEnabled: true }, new Date("2026-12-20T15:00:00Z"));

      expect(await closings.pendingPeriods(USER_A, NOW)).toEqual([{ from: "2026-12-01", to: "2026-12-31" }]);
    });

    it("follows the start day of the person", async () => {
      await enable(USER_A, { startDay: 28 });

      expect(await closings.pendingPeriods(USER_A, NOW)).toEqual([
        { from: "2026-10-28", to: "2026-11-27" },
        { from: "2026-11-28", to: "2026-12-27" },
      ]);
    });

    it("gives the result of the oldest one with the same totals as the balance card (adjustments and transfers left out)", async () => {
      const { source, savings, income, expense, adjust } = await seed();
      await enable();
      await move(USER_A, source.id, income.id, "income", 300000, "2026-11-05");
      await move(USER_A, source.id, expense.id, "expense", 120000, "2026-11-20");
      await move(USER_A, source.id, adjust.id, "expense", 9999, "2026-11-21");
      await t.db.insert(transfers).values({ userId: USER_A, fromAccountId: source.id, toAccountId: savings.id, amountCents: 5000, date: "2026-11-22" });
      await move(USER_A, source.id, income.id, "income", 1000, "2026-12-01");

      const { next } = await closings.pending(USER_A, NOW);

      expect(next).toEqual({ from: "2026-11-01", to: "2026-11-30", incomeCents: 300000, expenseCents: 120000, balanceCents: 180000 });
    });

    it("keeps each person's periods apart", async () => {
      await enable(USER_A);

      expect(await closings.pendingPeriods(USER_B, NOW)).toEqual([]);
    });
  });

  describe("close", () => {
    it("closes the oldest period with the result worked out here, and reserves with a real transfer", async () => {
      const { source, savings, income, expense } = await seed();
      await enable(USER_A, { piggy: savings.id });
      await move(USER_A, source.id, income.id, "income", 250000, "2026-11-05");
      await move(USER_A, source.id, expense.id, "expense", 190000, "2026-11-20");

      const closing = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 40000, sourceAccountId: source.id }, NOW);

      expect(closing).toMatchObject({
        periodFrom: "2026-11-01",
        periodTo: "2026-11-30",
        incomeCents: 250000,
        expenseCents: 190000,
        balanceCents: 60000,
        reservedCents: 40000,
        unreservedCents: 20000,
        sourceAccountId: source.id,
        piggyAccountId: savings.id,
        startDay: 1,
      });
      const [transfer] = await t.db.select().from(transfers);
      expect(transfer).toMatchObject({ id: closing.transferId, fromAccountId: source.id, toAccountId: savings.id, amountCents: 40000 });
    });

    it("can close without reserving and then there is no transfer", async () => {
      await enable();

      const closing = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 0, sourceAccountId: null }, NOW);

      expect(closing).toMatchObject({ reservedCents: 0, transferId: null, balanceCents: 0, unreservedCents: 0 });
      expect(await t.db.select().from(transfers)).toHaveLength(0);
    });

    it("closes one period after the other, oldest first", async () => {
      await enable();

      await expectAppError(closings.close(USER_A, { from: "2026-12-01", reservedCents: 0, sourceAccountId: null }, NOW), "CONFLICT");
      await closings.close(USER_A, { from: "2026-11-01", reservedCents: 0, sourceAccountId: null }, NOW);
      await closings.close(USER_A, { from: "2026-12-01", reservedCents: 0, sourceAccountId: null }, NOW);

      expect(await closings.pendingPeriods(USER_A, NOW)).toEqual([]);
      await expectAppError(closings.close(USER_A, { from: "2027-01-01", reservedCents: 0, sourceAccountId: null }, NOW), "VALIDATION");
    });

    it("never reserves more than the positive balance, never with a deficit, and never more than the origin has", async () => {
      const { source, savings, income, expense } = await seed(USER_A, 30000);
      await enable(USER_A, { piggy: savings.id });
      await move(USER_A, source.id, income.id, "income", 100000, "2026-11-05");
      await move(USER_A, source.id, expense.id, "expense", 60000, "2026-11-06");
      // Balance of the period: +40,000 cents; the origin has 30,000 + 100,000 - 60,000 = 70,000.

      await expectAppError(closings.close(USER_A, { from: "2026-11-01", reservedCents: 40001, sourceAccountId: source.id }, NOW), "VALIDATION");
      expect(await t.db.select().from(transfers)).toHaveLength(0);
      await expect(closings.close(USER_A, { from: "2026-11-01", reservedCents: 40000, sourceAccountId: source.id }, NOW)).resolves.toBeDefined();
    });

    it("does not offer to reserve when the balance is zero or negative", async () => {
      const { source, savings, expense } = await seed();
      await enable(USER_A, { piggy: savings.id });
      await move(USER_A, source.id, expense.id, "expense", 5000, "2026-11-06");

      await expectAppError(closings.close(USER_A, { from: "2026-11-01", reservedCents: 1, sourceAccountId: source.id }, NOW), "VALIDATION");
      const closing = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 0, sourceAccountId: null }, NOW);
      expect(closing).toMatchObject({ balanceCents: -5000, reservedCents: 0, unreservedCents: 0 });
    });

    it("refuses an origin that has not enough balance", async () => {
      const { source, savings, income } = await seed(USER_A, 0);
      await enable(USER_A, { piggy: savings.id });
      await move(USER_A, source.id, income.id, "income", 100000, "2026-11-05");
      // The salary arrived to another account: the origin only has 1,000.
      const [small] = await t.db.insert(accounts).values({ userId: USER_A, name: "Chica", type: "cash", initialBalanceCents: 1000 }).returning();

      await expectAppError(closings.close(USER_A, { from: "2026-11-01", reservedCents: 5000, sourceAccountId: small.id }, NOW), "VALIDATION");
    });

    it("needs the piggy bank to reserve, and a valid origin", async () => {
      const { source, savings, income } = await seed();
      await enable();
      await move(USER_A, source.id, income.id, "income", 100000, "2026-11-05");
      await expectAppError(closings.close(USER_A, { from: "2026-11-01", reservedCents: 100, sourceAccountId: source.id }, NOW), "VALIDATION");

      await piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: savings.id, closingEnabled: true }, ON_DAY);
      await expectAppError(closings.close(USER_A, { from: "2026-11-01", reservedCents: 100, sourceAccountId: savings.id }, NOW), "VALIDATION");
      const [card] = await t.db.insert(accounts).values({ userId: USER_A, name: "Visa", type: "card" }).returning();
      await expectAppError(closings.close(USER_A, { from: "2026-11-01", reservedCents: 100, sourceAccountId: card.id }, NOW), "VALIDATION");
    });

    it("is idempotent: closing the same period again gives the same closing and no second transfer", async () => {
      const { source, savings, income } = await seed();
      await enable(USER_A, { piggy: savings.id });
      await move(USER_A, source.id, income.id, "income", 100000, "2026-11-05");
      const input = { from: "2026-11-01", reservedCents: 30000, sourceAccountId: source.id };

      const first = await closings.close(USER_A, input, NOW);
      const second = await closings.close(USER_A, input, NOW);
      const [third, fourth] = await Promise.all([closings.close(USER_A, input, NOW), closings.close(USER_A, input, NOW)]);

      expect(second.id).toBe(first.id);
      expect([third.id, fourth.id]).toEqual([first.id, first.id]);
      expect(await t.db.select().from(transfers)).toHaveLength(1);
      expect(await t.db.select().from(periodClosings)).toHaveLength(1);
    });

    it("keeps the transfer and the closing together: if the closing fails, there is no transfer", async () => {
      const { source, savings, income } = await seed();
      await enable(USER_A, { piggy: savings.id });
      await move(USER_A, source.id, income.id, "income", 100000, "2026-11-05");
      await t.client.exec("ALTER TABLE period_closings ADD CONSTRAINT force_fail CHECK (reserved_cents <> 30000)");
      try {
        await expect(closings.close(USER_A, { from: "2026-11-01", reservedCents: 30000, sourceAccountId: source.id }, NOW)).rejects.toThrow();
        expect(await t.db.select().from(transfers)).toHaveLength(0);
      } finally {
        await t.client.exec("ALTER TABLE period_closings DROP CONSTRAINT force_fail");
      }
    });

    it("needs the history on", async () => {
      await expectAppError(closings.close(USER_A, { from: "2026-11-01", reservedCents: 0, sourceAccountId: null }, NOW), "VALIDATION");
    });

    it("keeps the snapshot even if the start day changes later", async () => {
      await enable();
      const closing = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 0, sourceAccountId: null }, NOW);
      await t.db.update(userSettings).set({ periodStartDay: 15 });

      const [row] = await t.db.select().from(periodClosings);
      expect(row).toMatchObject({ id: closing.id, startDay: 1, periodFrom: "2026-11-01", periodTo: "2026-11-30" });
    });

    it("never overlaps periods when the start day changes between closings", async () => {
      await enable();
      await closings.close(USER_A, { from: "2026-11-01", reservedCents: 0, sourceAccountId: null }, NOW);
      await t.db.update(userSettings).set({ periodStartDay: 15 });

      const [next] = await closings.pendingPeriods(USER_A, NOW);

      expect(next.from).toBe("2026-12-01");
      expect(next.to).toBe("2026-12-14");
    });
  });

  describe("a closing with the virtual piggy bank", () => {
    async function monthWithBalance() {
      const base = await seed();
      await enable(USER_A, { virtual: true });
      await move(USER_A, base.source.id, base.income.id, "income", 250000, "2026-11-05");
      await move(USER_A, base.source.id, base.expense.id, "expense", 190000, "2026-11-20");
      return base;
    }

    it("reserves without an account and without a transfer, and the money is set apart", async () => {
      await monthWithBalance();

      const closing = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 40000, sourceAccountId: null }, NOW);

      expect(closing).toMatchObject({
        reservedCents: 40000,
        unreservedCents: 20000,
        reservedVirtual: true,
        sourceAccountId: null,
        piggyAccountId: null,
        transferId: null,
      });
      expect(await t.db.select().from(transfers)).toHaveLength(0);
      const [movement] = await t.db.select().from(piggyMovements);
      expect(movement).toMatchObject({ kind: "reserve", amountCents: 40000, closingId: closing.id });
      expect(await piggy.virtualBalance(USER_A)).toBe(40000);
    });

    it("never reserves more than the positive balance or more than the money available", async () => {
      const { source } = await monthWithBalance();

      await expectAppError(closings.close(USER_A, { from: "2026-11-01", reservedCents: 60001, sourceAccountId: null }, NOW), "VALIDATION");
      // The money in the accounts goes down: the balance is 60000 but only 50000 is available.
      await t.db.update(accounts).set({ initialBalanceCents: -50000 + 0 }).where(eq(accounts.id, source.id));
      await t.db.insert(accounts).values({ userId: USER_A, name: "Tarjeta", type: "card", initialBalanceCents: 0 });
      const error = await expectAppError(closings.close(USER_A, { from: "2026-11-01", reservedCents: 60000, sourceAccountId: null }, NOW), "VALIDATION");
      expect(error.message).toMatch(/disponible/);
      expect(await t.db.select().from(periodClosings)).toHaveLength(0);
      expect(await t.db.select().from(piggyMovements)).toHaveLength(0);
    });

    it("can close without reserving: no movement is made", async () => {
      await monthWithBalance();

      const closing = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 0, sourceAccountId: null }, NOW);

      expect(closing).toMatchObject({ reservedCents: 0, reservedVirtual: false });
      expect(await t.db.select().from(piggyMovements)).toHaveLength(0);
    });

    it("undoing the last closing deletes its reservation and marks it reverted", async () => {
      await monthWithBalance();
      const closing = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 40000, sourceAccountId: null }, NOW);

      const undone = await closings.undo(USER_A, closing.id, NOW);

      expect(undone.revertedAt).not.toBeNull();
      expect(await t.db.select().from(piggyMovements)).toHaveLength(0);
      expect(await piggy.virtualBalance(USER_A)).toBe(0);
      expect(await t.db.select().from(periodClosings)).toHaveLength(1);
    });

    it("with a real account piggy bank the origin account is still required", async () => {
      const { savings, source, income } = await seed();
      await enable(USER_A, { piggy: savings.id });
      await move(USER_A, source.id, income.id, "income", 250000, "2026-11-05");

      await expectAppError(closings.close(USER_A, { from: "2026-11-01", reservedCents: 1000, sourceAccountId: null }, NOW), "VALIDATION");
    });

    it("the database rejects a virtual reservation with a transfer and a virtual flag without the reservation", async () => {
      const row = { userId: USER_A, periodFrom: "2026-11-01", periodTo: "2026-11-30", startDay: 1, incomeCents: 1000, expenseCents: 0, balanceCents: 1000 };
      await t.db.insert(periodClosings).values({ ...row, reservedCents: 500, reservedVirtual: true });
      await expect(t.db.insert(periodClosings).values({ ...row, periodFrom: "2026-12-01", periodTo: "2026-12-31", reservedCents: 500 })).rejects.toThrow();
    });
  });

  describe("the transfer of a closing", () => {
    async function closed() {
      const { source, savings, income } = await seed();
      await enable(USER_A, { piggy: savings.id });
      await move(USER_A, source.id, income.id, "income", 100000, "2026-11-05");
      const closing = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 30000, sourceAccountId: source.id }, NOW);
      return { closing, source, savings };
    }

    it("cannot be edited or deleted from the transfers", async () => {
      const { closing, source, savings } = await closed();

      await expectAppError(transfersService.remove(USER_A, closing.transferId!), "IN_USE");
      await expectAppError(
        transfersService.update(USER_A, closing.transferId!, { fromAccountId: source.id, toAccountId: savings.id, amountCents: 1, date: "2026-12-01", note: null }),
        "IN_USE",
      );
      expect(await t.db.select().from(transfers)).toHaveLength(1);
    });

    it("an ordinary reservation is a normal transfer: it can be deleted", async () => {
      const { source } = await closed();
      const { id } = await piggy.reserve(USER_A, { sourceAccountId: source.id, amountCents: 100 }, NOW);

      await expect(transfersService.remove(USER_A, id)).resolves.toBeUndefined();
    });

    it("undoing the closing deletes the transfer and marks the closing as reverted, without deleting it", async () => {
      const { closing } = await closed();

      const undone = await closings.undo(USER_A, closing.id, NOW);

      expect(undone.revertedAt).toEqual(NOW);
      expect(undone.transferId).toBeNull();
      expect(await t.db.select().from(transfers)).toHaveLength(0);
      const rows = await t.db.select().from(periodClosings);
      expect(rows).toHaveLength(1);
      expect(rows[0].reservedCents).toBe(30000);
    });

    it("after undoing, the period is pending again and can be closed again", async () => {
      const { closing, source } = await closed();
      await closings.undo(USER_A, closing.id, NOW);

      expect((await closings.pendingPeriods(USER_A, NOW))[0].from).toBe("2026-11-01");
      const again = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 10000, sourceAccountId: source.id }, NOW);
      expect(again.id).not.toBe(closing.id);
      expect(await t.db.select().from(transfers)).toHaveLength(1);
    });

    it("only the last closing can be undone, and undoing twice does nothing more", async () => {
      await enable();
      const first = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 0, sourceAccountId: null }, NOW);
      const second = await closings.close(USER_A, { from: "2026-12-01", reservedCents: 0, sourceAccountId: null }, NOW);

      await expectAppError(closings.undo(USER_A, first.id, NOW), "CONFLICT");
      await closings.undo(USER_A, second.id, NOW);
      await expect(closings.undo(USER_A, second.id, NOW)).resolves.toMatchObject({ id: second.id });
      await expect(closings.undo(USER_A, first.id, NOW)).resolves.toBeDefined();
    });

    it("cannot undo the closing of another person", async () => {
      const { closing } = await closed();

      await expectAppError(closings.undo(USER_B, closing.id, NOW), "NOT_FOUND");
    });
  });

  describe("the history and the bell", () => {
    async function twoClosings() {
      await enable();
      const first = await closings.close(USER_A, { from: "2026-11-01", reservedCents: 0, sourceAccountId: null }, NOW);
      const second = await closings.close(USER_A, { from: "2026-12-01", reservedCents: 0, sourceAccountId: null }, NOW);
      return { first, second };
    }

    it("lists every closing, newest period first", async () => {
      const { first, second } = await twoClosings();

      expect((await closings.list(USER_A)).map((c) => c.id)).toEqual([second.id, first.id]);
    });

    it("the bell shows the closings with their unseen count, and seeing one lowers it", async () => {
      const { first, second } = await twoClosings();

      let notices = await closings.notices(USER_A);
      expect(notices.items.map((c) => c.id)).toEqual([second.id, first.id]);
      expect(notices.unseenCount).toBe(2);

      await closings.markSeen(USER_A, second.id, NOW);
      notices = await closings.notices(USER_A);
      expect(notices.unseenCount).toBe(1);
    });

    it("taking a notice off the bell does not delete the closing, its transfer or its row in the history", async () => {
      const { first, second } = await twoClosings();

      await closings.dismiss(USER_A, second.id, NOW);

      expect((await closings.notices(USER_A)).items.map((c) => c.id)).toEqual([first.id]);
      expect((await closings.list(USER_A)).map((c) => c.id)).toEqual([second.id, first.id]);
      expect(await t.db.select().from(periodClosings)).toHaveLength(2);
    });

    it("can take all the notices off the bell at once, and the history stays", async () => {
      await twoClosings();

      await closings.dismissAll(USER_A, NOW);

      expect((await closings.notices(USER_A)).items).toEqual([]);
      expect(await closings.list(USER_A)).toHaveLength(2);
    });

    it("a reverted closing leaves the bell but stays in the history, marked", async () => {
      const { second } = await twoClosings();
      await closings.undo(USER_A, second.id, NOW);

      expect((await closings.notices(USER_A)).items).toHaveLength(1);
      const all = await closings.list(USER_A);
      expect(all.find((c) => c.id === second.id)?.revertedAt).not.toBeNull();
    });

    it("never shows or touches another person's closings", async () => {
      const { first } = await twoClosings();

      expect((await closings.notices(USER_B)).items).toEqual([]);
      expect(await closings.list(USER_B)).toEqual([]);
      await expectAppError(closings.dismiss(USER_B, first.id, NOW), "NOT_FOUND");
      await expectAppError(closings.markSeen(USER_B, first.id, NOW), "NOT_FOUND");
      await closings.dismissAll(USER_B, NOW);
      expect((await closings.notices(USER_A)).items).toHaveLength(2);
    });
  });

  describe("the database keeps the rules too", () => {
    it("rejects a reservation larger than the positive balance, a reservation without a transfer, and a repeated period", async () => {
      const row = {
        userId: USER_A,
        periodFrom: "2026-11-01",
        periodTo: "2026-11-30",
        startDay: 1,
        incomeCents: 1000,
        expenseCents: 0,
        balanceCents: 1000,
      };
      await expect(t.db.insert(periodClosings).values({ ...row, reservedCents: 2000 })).rejects.toThrow();
      await expect(t.db.insert(periodClosings).values({ ...row, reservedCents: 500 })).rejects.toThrow();
      await t.db.insert(periodClosings).values({ ...row, reservedCents: 0 });
      await expect(t.db.insert(periodClosings).values({ ...row, reservedCents: 0 })).rejects.toThrow();
    });
  });
});
