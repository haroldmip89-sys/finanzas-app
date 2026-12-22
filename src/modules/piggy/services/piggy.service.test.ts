import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { accounts, categories, transactions, transfers, userSettings } from "@/db/schema";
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
      "TRUNCATE period_closings, transactions, transfers, user_settings, categories, accounts RESTART IDENTITY CASCADE",
    );
  });

  const account = (userId: string, name: string, type: "bank" | "cash" | "card" | "wallet" = "bank", initial = 0) =>
    t.db.insert(accounts).values({ userId, name, type, initialBalanceCents: initial }).returning().then((r) => r[0]);

  describe("settings", () => {
    it("is off by default, without creating a row", async () => {
      expect(await piggy.get(USER_A)).toEqual({ piggyEnabled: false, piggyAccountId: null, closingEnabled: false, closingEnabledAt: null });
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
