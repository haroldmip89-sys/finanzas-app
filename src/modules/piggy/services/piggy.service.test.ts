import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { accounts, categories, piggyMovements, transactions, transfers, userSettings } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Database } from "@/db/types";
import { AppError } from "@/lib/errors";
import { createAccountsService } from "@/modules/accounts/services/accounts.service";

import { createPiggyService } from "./piggy.service";

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const USER_A = "user_a";
const USER_B = "user_b";
const NOW = new Date("2026-12-10T15:00:00Z");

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

describe("piggy service", () => {
  let t: TestDb;
  let piggy: ReturnType<typeof createPiggyService>;
  let accountsService: ReturnType<typeof createAccountsService>;

  beforeAll(async () => {
    t = await createTestDb();
    piggy = createPiggyService(t.db as unknown as Database);
    accountsService = createAccountsService(t.db as unknown as Database);
  });

  afterAll(async () => {
    await t.client.close();
  });

  beforeEach(async () => {
    await t.client.exec(
      "TRUNCATE piggy_movements, period_closings, transactions, transfers, user_settings, categories, accounts RESTART IDENTITY CASCADE",
    );
  });

  const account = (userId: string, name: string, type: "bank" | "cash" | "card" | "wallet" = "bank", initial = 0) =>
    t.db.insert(accounts).values({ userId, name, type, initialBalanceCents: initial }).returning().then((r) => r[0]);

  describe("settings", () => {
    it("is off by default, without creating a row", async () => {
      expect(await piggy.get(USER_A)).toEqual({ piggyEnabled: false, piggyKind: "account", piggyAccountId: null, closingEnabled: false, closingEnabledAt: null });
      expect(await t.db.select().from(userSettings)).toHaveLength(0);
    });

    it("turns the piggy bank on with an account, and that account leaves the available money", async () => {
      const savings = await account(USER_A, "Ahorros");

      const saved = await piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: savings.id, closingEnabled: false }, NOW);

      expect(saved).toMatchObject({ piggyEnabled: true, piggyAccountId: savings.id });
      const [row] = await t.db.select().from(accounts);
      expect(row.includeInAvailable).toBe(false);
      expect(await t.db.select().from(accounts)).toHaveLength(1);
    });

    it("needs an account when it is turned on", async () => {
      await expect(piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: null, closingEnabled: false }, NOW)).rejects.toThrow();
    });

    it("refuses a credit card, an archived account and an account of another person", async () => {
      const card = await account(USER_A, "Visa", "card");
      const old = await account(USER_A, "Vieja");
      await accountsService.archive(USER_A, old.id);
      const other = await account(USER_B, "Ajena");

      for (const target of [card, old, other]) {
        await expectAppError(piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: target.id, closingEnabled: false }, NOW), "VALIDATION");
      }
    });

    it("remembers the day the history was turned on only when it changes from off to on", async () => {
      const first = await piggy.save(USER_A, { piggyEnabled: false, piggyAccountId: null, closingEnabled: true }, NOW);
      expect(first.closingEnabledAt).toBe("2026-12-10");

      const later = new Date("2026-12-20T15:00:00Z");
      const again = await piggy.save(USER_A, { piggyEnabled: false, piggyAccountId: null, closingEnabled: true }, later);
      expect(again.closingEnabledAt).toBe("2026-12-10");
    });

    it("turning it off moves no money and frees the account", async () => {
      const savings = await account(USER_A, "Ahorros", "bank", 5000);
      await piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: savings.id, closingEnabled: false }, NOW);

      await piggy.save(USER_A, { piggyEnabled: false, piggyAccountId: null, closingEnabled: false }, NOW);

      expect((await piggy.get(USER_A)).piggyAccountId).toBeNull();
      await expect(accountsService.archive(USER_A, savings.id)).resolves.toBeDefined();
      expect(await t.db.select().from(transfers)).toHaveLength(0);
    });

    it("keeps each person's settings apart", async () => {
      const savings = await account(USER_A, "Ahorros");
      await piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: savings.id, closingEnabled: true }, NOW);

      expect((await piggy.get(USER_B)).piggyEnabled).toBe(false);
    });

    it("does not touch the other settings of the same row", async () => {
      await t.db.insert(userSettings).values({ userId: USER_A, mindfulEnabled: false, periodStartDay: 28 });
      const savings = await account(USER_A, "Ahorros");

      await piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: savings.id, closingEnabled: false }, NOW);

      const [row] = await t.db.select().from(userSettings);
      expect(row).toMatchObject({ mindfulEnabled: false, periodStartDay: 28, piggyEnabled: true });
    });
  });

  describe("the account that is the piggy bank", () => {
    it("cannot be archived or deleted while it is on, and stays out of the available money", async () => {
      const savings = await account(USER_A, "Ahorros");
      await piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: savings.id, closingEnabled: false }, NOW);

      await expectAppError(accountsService.archive(USER_A, savings.id), "CONFLICT");
      await expectAppError(accountsService.remove(USER_A, savings.id), "CONFLICT");
      const updated = await accountsService.update(USER_A, savings.id, { name: "Ahorros", type: "bank", initialBalanceCents: 0, includeInAvailable: true });
      expect(updated.includeInAvailable).toBe(false);
    });
  });

  describe("the accounts that receive income", () => {
    async function income(userId: string, accountId: string, date: string, systemKey: string | null = null) {
      const [category] = await t.db
        .insert(categories)
        .values({ userId, name: systemKey ?? `Sueldo ${date}`, kind: "income", icon: "tag", systemKey })
        .returning();
      await t.db.insert(transactions).values({ userId, accountId, categoryId: category.id, type: "income", amountCents: 100000, date });
    }

    it("lists the accounts with income in the last 90 days, without repeating them", async () => {
      const salary = await account(USER_A, "Sueldo");
      const other = await account(USER_A, "Otra");
      await income(USER_A, salary.id, "2026-12-01");
      await income(USER_A, salary.id, "2026-11-01");

      expect(await piggy.incomeAccountIds(USER_A, NOW)).toEqual([salary.id]);
      expect(await piggy.incomeAccountIds(USER_A, NOW)).not.toContain(other.id);
    });

    it("ignores income older than 90 days, expenses, balance adjustments and other people", async () => {
      const old = await account(USER_A, "Vieja");
      const spender = await account(USER_A, "Gastos");
      const adjusted = await account(USER_A, "Ajustada");
      const theirs = await account(USER_B, "Ajena");
      await income(USER_A, old.id, "2026-06-01");
      const [category] = await t.db.insert(categories).values({ userId: USER_A, name: "Comida", kind: "expense", icon: "tag" }).returning();
      await t.db.insert(transactions).values({ userId: USER_A, accountId: spender.id, categoryId: category.id, type: "expense", amountCents: 5000, date: "2026-12-01" });
      await income(USER_A, adjusted.id, "2026-12-02", "adjustment_income");
      await income(USER_B, theirs.id, "2026-12-01");

      expect(await piggy.incomeAccountIds(USER_A, NOW)).toEqual([]);
    });
  });

  describe("the virtual piggy bank", () => {
    const VIRTUAL = { piggyEnabled: true, piggyKind: "virtual", piggyAccountId: null, closingEnabled: false } as const;

    it("is turned on without an account, and no account changes", async () => {
      const bcp = await account(USER_A, "BCP", "bank", 100000);

      const saved = await piggy.save(USER_A, VIRTUAL, NOW);

      expect(saved).toMatchObject({ piggyEnabled: true, piggyKind: "virtual", piggyAccountId: null });
      const [row] = await t.db.select().from(accounts);
      expect(row).toMatchObject({ id: bcp.id, includeInAvailable: true });
    });

    it("ignores an account that comes with it", async () => {
      const bcp = await account(USER_A, "BCP");

      const saved = await piggy.save(USER_A, { ...VIRTUAL, piggyAccountId: bcp.id }, NOW);

      expect(saved.piggyAccountId).toBeNull();
    });

    it("sets money apart and releases it, with the balance worked out from the movements", async () => {
      await account(USER_A, "BCP", "bank", 100000);
      await piggy.save(USER_A, VIRTUAL, NOW);

      await piggy.reserveVirtual(USER_A, { amountCents: 30000 }, NOW);
      await piggy.reserveVirtual(USER_A, { amountCents: 20000 }, NOW);
      await piggy.release(USER_A, { amountCents: 5000 }, NOW);

      expect(await piggy.virtualBalance(USER_A)).toBe(45000);
      // No transfer was made and the balance of the account did not change.
      expect(await t.db.select().from(transfers)).toHaveLength(0);
      expect(await piggy.availableNow(USER_A)).toBe(55000);
    });

    it("never reserves more than the money available, and never releases more than it holds", async () => {
      await account(USER_A, "BCP", "bank", 100000);
      await piggy.save(USER_A, VIRTUAL, NOW);

      await expectAppError(piggy.reserveVirtual(USER_A, { amountCents: 100001 }, NOW), "VALIDATION");
      await piggy.reserveVirtual(USER_A, { amountCents: 100000 }, NOW);
      // Everything is set apart: nothing more can be.
      await expectAppError(piggy.reserveVirtual(USER_A, { amountCents: 1 }, NOW), "VALIDATION");
      await expectAppError(piggy.release(USER_A, { amountCents: 100001 }, NOW), "VALIDATION");
      expect(await piggy.virtualBalance(USER_A)).toBe(100000);
    });

    it("counts the debt of the cards when it works out the money available", async () => {
      await account(USER_A, "BCP", "bank", 100000);
      await account(USER_A, "Visa", "card", -30000);
      await piggy.save(USER_A, VIRTUAL, NOW);

      await expectAppError(piggy.reserveVirtual(USER_A, { amountCents: 70001 }, NOW), "VALIDATION");
      await piggy.reserveVirtual(USER_A, { amountCents: 70000 }, NOW);
    });

    it("needs the virtual mode: it does not work with a real account piggy bank or with it off", async () => {
      const savings = await account(USER_A, "Ahorros", "bank", 100000);
      await expectAppError(piggy.reserveVirtual(USER_A, { amountCents: 100 }, NOW), "VALIDATION");

      await piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: savings.id, closingEnabled: false }, NOW);
      await expectAppError(piggy.reserveVirtual(USER_A, { amountCents: 100 }, NOW), "VALIDATION");
      await expectAppError(piggy.release(USER_A, { amountCents: 100 }, NOW), "VALIDATION");
    });

    it("cannot be turned off or changed while it holds money, and can once it is released", async () => {
      const savings = await account(USER_A, "Ahorros", "bank", 100000);
      await piggy.save(USER_A, VIRTUAL, NOW);
      await piggy.reserveVirtual(USER_A, { amountCents: 25000 }, NOW);

      const off = await expectAppError(piggy.save(USER_A, { piggyEnabled: false, piggyAccountId: null, closingEnabled: false }, NOW), "VALIDATION");
      expect(off.message).toMatch(/Libera primero/);
      await expectAppError(piggy.save(USER_A, { piggyEnabled: true, piggyKind: "account", piggyAccountId: savings.id, closingEnabled: false }, NOW), "VALIDATION");
      // Staying virtual (for example only changing the history) is fine.
      await piggy.save(USER_A, { ...VIRTUAL, closingEnabled: true }, NOW);

      await piggy.release(USER_A, { amountCents: 25000 }, NOW);
      await piggy.save(USER_A, { piggyEnabled: true, piggyKind: "account", piggyAccountId: savings.id, closingEnabled: false }, NOW);
      expect((await piggy.get(USER_A)).piggyKind).toBe("account");
    });

    it("lists the latest 10 movements, newest first, and keeps each person apart", async () => {
      await account(USER_A, "BCP", "bank", 1000000);
      await piggy.save(USER_A, VIRTUAL, NOW);
      for (let i = 1; i <= 12; i++) await piggy.reserveVirtual(USER_A, { amountCents: i * 100 }, new Date(`2026-12-${String(i).padStart(2, "0")}T15:00:00Z`));
      await piggy.release(USER_A, { amountCents: 100 }, new Date("2026-12-20T15:00:00Z"));

      const items = await piggy.movements(USER_A);

      expect(items).toHaveLength(10);
      expect(items[0]).toMatchObject({ kind: "release", amountCents: 100, fromClosing: false });
      expect(items[1]).toMatchObject({ kind: "reserve", amountCents: 1200 });
      expect(await piggy.movements(USER_B)).toEqual([]);
      expect(await piggy.virtualBalance(USER_B)).toBe(0);
    });

    it("the database rejects an amount that is not positive, an unknown kind and a release from a closing", async () => {
      const row = { userId: USER_A, date: "2026-12-01" };
      await expect(t.db.insert(piggyMovements).values({ ...row, kind: "reserve", amountCents: 0 })).rejects.toThrow();
      await expect(t.db.insert(piggyMovements).values({ ...row, kind: "steal", amountCents: 100 })).rejects.toThrow();
      await t.db.insert(piggyMovements).values({ ...row, kind: "reserve", amountCents: 100 });
    });

    it("the database rejects a virtual piggy bank with an account and an account one without it", async () => {
      const bcp = await account(USER_A, "BCP");
      await expect(
        t.db.insert(userSettings).values({ userId: USER_A, piggyEnabled: true, piggyKind: "virtual", piggyAccountId: bcp.id }),
      ).rejects.toThrow();
      await expect(t.db.insert(userSettings).values({ userId: USER_B, piggyEnabled: true, piggyKind: "account" })).rejects.toThrow();
      await expect(t.db.insert(userSettings).values({ userId: USER_B, piggyKind: "other" })).rejects.toThrow();
    });
  });

  describe("reserve", () => {
    async function setup(balance = 50000) {
      const source = await account(USER_A, "BCP", "bank", balance);
      const savings = await account(USER_A, "Ahorros");
      await piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: savings.id, closingEnabled: false }, NOW);
      return { source, savings };
    }

    it("makes a real transfer to the piggy bank, with today's date", async () => {
      const { source, savings } = await setup();

      await piggy.reserve(USER_A, { sourceAccountId: source.id, amountCents: 20000 }, NOW);

      const [row] = await t.db.select().from(transfers);
      expect(row).toMatchObject({ fromAccountId: source.id, toAccountId: savings.id, amountCents: 20000, date: "2026-12-10" });
      expect(await t.db.select().from(transactions)).toHaveLength(0);
    });

    it("never moves more than the real balance of the origin, and it can move all of it", async () => {
      const { source } = await setup(50000);

      await expectAppError(piggy.reserve(USER_A, { sourceAccountId: source.id, amountCents: 50001 }, NOW), "VALIDATION");
      await expect(piggy.reserve(USER_A, { sourceAccountId: source.id, amountCents: 50000 }, NOW)).resolves.toBeDefined();
      expect(await t.db.select().from(transfers)).toHaveLength(1);
    });

    it("needs the piggy bank on, and a valid origin: not a card, not the piggy bank, not archived, not another person's", async () => {
      const card = await account(USER_A, "Visa", "card", 100000);
      const other = await account(USER_B, "Ajena", "bank", 100000);
      await expectAppError(piggy.reserve(USER_A, { sourceAccountId: card.id, amountCents: 100 }, NOW), "VALIDATION");

      const { source, savings } = await setup();
      await expectAppError(piggy.reserve(USER_A, { sourceAccountId: card.id, amountCents: 100 }, NOW), "VALIDATION");
      await expectAppError(piggy.reserve(USER_A, { sourceAccountId: savings.id, amountCents: 100 }, NOW), "VALIDATION");
      await expectAppError(piggy.reserve(USER_A, { sourceAccountId: other.id, amountCents: 100 }, NOW), "VALIDATION");
      await t.db.update(accounts).set({ archivedAt: new Date() }).where(eqId(source.id));
      await expectAppError(piggy.reserve(USER_A, { sourceAccountId: source.id, amountCents: 100 }, NOW), "VALIDATION");
    });

    it("rejects a wrong amount", async () => {
      const { source } = await setup();

      await expect(piggy.reserve(USER_A, { sourceAccountId: source.id, amountCents: 0 }, NOW)).rejects.toThrow();
      await expect(piggy.reserve(USER_A, { sourceAccountId: source.id, amountCents: 1.5 }, NOW)).rejects.toThrow();
    });

    it("uses the balance with the movements of the origin, not only its initial balance", async () => {
      const { source } = await setup(10000);
      const [category] = await t.db.insert(categories).values({ userId: USER_A, name: "Comida", kind: "expense", icon: "tag" }).returning();
      await t.db.insert(transactions).values({ userId: USER_A, accountId: source.id, categoryId: category.id, type: "expense", amountCents: 7000, date: "2026-12-01" });

      await expectAppError(piggy.reserve(USER_A, { sourceAccountId: source.id, amountCents: 4000 }, NOW), "VALIDATION");
      await expect(piggy.reserve(USER_A, { sourceAccountId: source.id, amountCents: 3000 }, NOW)).resolves.toBeDefined();
    });
  });
});

function eqId(id: string) {
  return eq(accounts.id, id);
}
