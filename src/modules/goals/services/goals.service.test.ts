import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { accounts, categories, goalContributions, transactions } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Database } from "@/db/types";
import { AppError } from "@/lib/errors";

import type { GoalInput } from "../schemas/goal.schema";
import { createPiggyService } from "@/modules/piggy/services/piggy.service";

import { createGoalsService } from "./goals.service";

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const USER_A = "user_a";
const USER_B = "user_b";
// 6 Dec 2026 in Lima.
const NOW = new Date("2026-12-06T15:00:00Z");
const GOAL: GoalInput = { name: "Vacaciones", targetCents: 150000, targetDate: "2027-06-06", note: null };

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

describe("goals service", () => {
  let t: TestDb;
  let service: ReturnType<typeof createGoalsService>;
  let piggy: ReturnType<typeof createPiggyService>;

  beforeAll(async () => {
    t = await createTestDb();
    service = createGoalsService(t.db as unknown as Database);
    piggy = createPiggyService(t.db as unknown as Database);
  });

  afterAll(async () => {
    await t.client.close();
  });

  beforeEach(async () => {
    await t.client.exec(
      "TRUNCATE piggy_movements, user_settings, goal_contributions, goals, avoided_purchases, budgets, transactions, transfers, categories, accounts RESTART IDENTITY CASCADE",
    );
  });

  async function newGoal(userId = USER_A, input: Partial<GoalInput> = {}) {
    return service.create(userId, { ...GOAL, ...input }, NOW);
  }

  const add = (goalId: string, amountCents: number, date = "2026-12-05", userId = USER_A) =>
    service.addContribution(userId, goalId, { amountCents, date, note: null }, NOW);

  describe("creating and editing", () => {
    it("creates an active goal with its data", async () => {
      const goal = await newGoal(USER_A, { note: "Playa" });

      expect(goal).toMatchObject({
        userId: USER_A,
        name: "Vacaciones",
        targetCents: 150000,
        targetDate: "2027-06-06",
        note: "Playa",
        status: "active",
      });
    });

    it("needs only a name and a target", async () => {
      const goal = await service.create(USER_A, { name: " Fondo ", targetCents: 5000 }, NOW);

      expect(goal).toMatchObject({ name: "Fondo", targetDate: null, note: null });
    });

    it("rejects an empty name, a target of 0 and a past target date", async () => {
      await expect(service.create(USER_A, { ...GOAL, name: "  " }, NOW)).rejects.toThrow();
      await expect(service.create(USER_A, { ...GOAL, targetCents: 0 }, NOW)).rejects.toThrow();
      const error = await expectAppError(
        service.create(USER_A, { ...GOAL, targetDate: "2026-12-05" }, NOW),
        "VALIDATION",
      );
      expect(error.fieldErrors?.targetDate).toBeDefined();
    });

    it("edits a goal and keeps a past date that was already set", async () => {
      const goal = await newGoal(USER_A, { targetDate: "2026-12-10" });
      const later = new Date("2026-12-20T15:00:00Z");

      const edited = await service.update(
        USER_A,
        goal.id,
        { ...GOAL, name: "Viaje", targetDate: "2026-12-10" },
        later,
      );

      expect(edited).toMatchObject({ name: "Viaje", targetDate: "2026-12-10" });
      await expectAppError(
        service.update(USER_A, goal.id, { ...GOAL, targetDate: "2026-12-11" }, later),
        "VALIDATION",
      );
    });

    it("recalculates the status when the target changes", async () => {
      const goal = await newGoal(USER_A, { targetCents: 10000 });
      await add(goal.id, 10000);
      expect((await service.list(USER_A, NOW)).items[0].status).toBe("achieved");

      await service.update(USER_A, goal.id, { ...GOAL, targetCents: 20000 }, NOW);

      expect((await service.list(USER_A, NOW)).items[0].status).toBe("active");
    });
  });

  describe("progress and status", () => {
    it("adds contributions and subtracts withdrawals", async () => {
      const goal = await newGoal();
      await add(goal.id, 50000);
      await add(goal.id, 30000);
      await add(goal.id, -10000);

      const [item] = (await service.list(USER_A, NOW)).items;

      expect(item).toMatchObject({
        progressCents: 70000,
        percent: 46,
        remainingCents: 80000,
        contributionCount: 3,
        status: "active",
      });
    });

    it("becomes achieved when the progress reaches the target and goes back with a withdrawal", async () => {
      const goal = await newGoal(USER_A, { targetCents: 100000 });
      await add(goal.id, 100000);
      expect((await service.list(USER_A, NOW)).items[0]).toMatchObject({
        status: "achieved",
        percent: 100,
        pace: { kind: "done" },
      });

      await add(goal.id, -1);

      expect((await service.list(USER_A, NOW)).items[0].status).toBe("active");
    });

    it("counts only this month's contributions in monthNetCents", async () => {
      const goal = await newGoal();
      await add(goal.id, 40000, "2026-11-30");
      await add(goal.id, 25000, "2026-12-01");
      await add(goal.id, -5000, "2026-12-04");

      const [item] = (await service.list(USER_A, NOW)).items;

      expect(item.progressCents).toBe(60000);
      expect(item.monthNetCents).toBe(20000);
    });

    it("suggests a monthly amount only with a target date", async () => {
      const dated = await newGoal(USER_A, { name: "Con fecha" });
      const open = await newGoal(USER_A, { name: "Sin fecha", targetDate: null });

      const items = (await service.list(USER_A, NOW)).items;

      expect(items.find((i) => i.id === dated.id)?.pace).toEqual({
        kind: "monthly",
        cents: 25000,
        months: 6,
      });
      expect(items.find((i) => i.id === open.id)?.pace).toEqual({ kind: "none" });
    });

    it("reports the totals without counting archived goals", async () => {
      const a = await newGoal(USER_A, { name: "A", targetCents: 10000 });
      const b = await newGoal(USER_A, { name: "B" });
      const c = await newGoal(USER_A, { name: "C" });
      await add(a.id, 10000);
      await add(b.id, 5000);
      await add(c.id, 9000);
      await service.archive(USER_A, c.id);

      const { totals } = await service.list(USER_A, NOW);

      expect(totals).toEqual({ activeCount: 1, achievedCount: 1, progressCents: 15000 });
    });

    it("lists a goal without contributions with zero progress", async () => {
      await newGoal();

      expect((await service.list(USER_A, NOW)).items[0]).toMatchObject({
        progressCents: 0,
        percent: 0,
        contributionCount: 0,
      });
    });
  });

  describe("contributions", () => {
    it("rejects a withdrawal bigger than the progress", async () => {
      const goal = await newGoal();
      await add(goal.id, 10000);

      const error = await expectAppError(add(goal.id, -10001), "VALIDATION");

      expect(error.fieldErrors?.amount).toBeDefined();
    });

    it("rejects a zero amount, a future date and an archived goal", async () => {
      const goal = await newGoal();

      await expect(add(goal.id, 0)).rejects.toThrow();
      await expectAppError(add(goal.id, 100, "2026-12-07"), "VALIDATION");
      await service.archive(USER_A, goal.id);
      await expectAppError(add(goal.id, 100), "CONFLICT");
    });

    it("edits and removes a contribution, keeping the progress above 0", async () => {
      const goal = await newGoal();
      const first = await add(goal.id, 50000);
      const second = await add(goal.id, 20000);
      await add(goal.id, -60000);

      await expectAppError(service.removeContribution(USER_A, first.id), "CONFLICT");
      await expectAppError(
        service.updateContribution(USER_A, first.id, { amountCents: 100, date: "2026-12-05", note: null }, NOW),
        "VALIDATION",
      );

      const edited = await service.updateContribution(
        USER_A,
        second.id,
        { amountCents: 25000, date: "2026-12-04", note: "Bono" },
        NOW,
      );
      expect(edited).toMatchObject({ amountCents: 25000, note: "Bono" });
      expect((await service.list(USER_A, NOW)).items[0].progressCents).toBe(15000);

      // Removing it now would leave the goal below 0 because of the withdrawal.
      await expectAppError(service.removeContribution(USER_A, second.id), "CONFLICT");
    });

    it("lists the history with the newest first", async () => {
      const goal = await newGoal();
      await add(goal.id, 100, "2026-12-01");
      await add(goal.id, 300, "2026-12-05");
      await add(goal.id, 200, "2026-12-03");

      const history = await service.listContributions(USER_A, goal.id);

      expect(history.map((c) => c.amountCents)).toEqual([300, 200, 100]);
    });

    it("makes the goal active again when a contribution that reached the target is removed", async () => {
      const goal = await newGoal(USER_A, { targetCents: 10000 });
      const reached = await add(goal.id, 10000);
      expect((await service.list(USER_A, NOW)).items[0].status).toBe("achieved");

      await service.removeContribution(USER_A, reached.id);

      expect((await service.list(USER_A, NOW)).items[0]).toMatchObject({
        status: "active",
        progressCents: 0,
      });
    });
  });

  describe("archiving and deleting", () => {
    it("archives and unarchives keeping the history and the right status", async () => {
      const goal = await newGoal(USER_A, { targetCents: 10000 });
      await add(goal.id, 10000);

      await service.archive(USER_A, goal.id);
      expect((await service.list(USER_A, NOW)).items[0].status).toBe("archived");

      const back = await service.unarchive(USER_A, goal.id);
      expect(back.status).toBe("achieved");
      expect(await service.listContributions(USER_A, goal.id)).toHaveLength(1);
    });

    it("deletes a goal without contributions", async () => {
      const goal = await newGoal();

      await service.remove(USER_A, goal.id);

      expect((await service.list(USER_A, NOW)).items).toEqual([]);
    });

    it("does not delete a goal that has contributions", async () => {
      const goal = await newGoal();
      await add(goal.id, 100);

      await expectAppError(service.remove(USER_A, goal.id), "IN_USE");

      expect((await service.list(USER_A, NOW)).items).toHaveLength(1);
    });
  });

  describe("ownership", () => {
    it("never shows or changes the goals of another user", async () => {
      const goal = await newGoal(USER_A);
      const contribution = await add(goal.id, 5000);

      expect((await service.list(USER_B, NOW)).items).toEqual([]);
      await expectAppError(service.update(USER_B, goal.id, GOAL, NOW), "NOT_FOUND");
      await expectAppError(service.archive(USER_B, goal.id), "NOT_FOUND");
      await expectAppError(service.unarchive(USER_B, goal.id), "NOT_FOUND");
      await expectAppError(service.remove(USER_B, goal.id), "NOT_FOUND");
      await expectAppError(service.listContributions(USER_B, goal.id), "NOT_FOUND");
      await expectAppError(add(goal.id, 100, "2026-12-05", USER_B), "NOT_FOUND");
      await expectAppError(
        service.updateContribution(USER_B, contribution.id, { amountCents: 1, date: "2026-12-05", note: null }, NOW),
        "NOT_FOUND",
      );
      await expectAppError(service.removeContribution(USER_B, contribution.id), "NOT_FOUND");
      expect((await service.list(USER_A, NOW)).items[0].progressCents).toBe(5000);
    });
  });

  it("does not touch balances, transactions, categories or accounts", async () => {
    const [account] = await t.db
      .insert(accounts)
      .values({ userId: USER_A, name: "Banco", type: "bank", initialBalanceCents: 100000 })
      .returning();
    const [category] = await t.db
      .insert(categories)
      .values({ userId: USER_A, name: "Comida", kind: "expense" })
      .returning();
    await t.db.insert(transactions).values({
      userId: USER_A,
      accountId: account.id,
      categoryId: category.id,
      type: "expense",
      amountCents: 1000,
      date: "2026-12-05",
    });
    const count = async () => {
      const result = await t.client.query<{ n: number }>(
        "select (select count(*) from transactions)::int + (select count(*) from accounts)::int as n",
      );
      return result.rows[0].n;
    };
    const before = await count();

    const goal = await newGoal();
    await add(goal.id, 5000);
    await service.archive(USER_A, goal.id);

    expect(await count()).toBe(before);
  });

  describe("contributing from the piggy bank (spec 028b)", () => {
    // The virtual piggy bank with 100000 reserved, on an account with enough money.
    async function virtualPiggy(reserved = 100000) {
      await t.db.insert(accounts).values({ userId: USER_A, name: "BCP", type: "bank", initialBalanceCents: 500000 });
      await piggy.save(USER_A, { piggyEnabled: true, piggyKind: "virtual", piggyAccountId: null, closingEnabled: false }, NOW);
      if (reserved > 0) await piggy.reserveVirtual(USER_A, { amountCents: reserved }, NOW);
    }

    const fromPiggy = (goalId: string, amountCents: number, userId = USER_A) =>
      service.addContribution(userId, goalId, { amountCents, fromPiggy: true, date: "2026-12-05", note: null }, NOW);

    it("assigns money that the Alcancía has free, without changing its total or the money available", async () => {
      await virtualPiggy();
      const goal = await newGoal();
      const availableBefore = await piggy.availableNow(USER_A);

      await fromPiggy(goal.id, 30000);

      expect(await piggy.overview(USER_A)).toEqual({ totalCents: 100000, assignedCents: 30000, freeCents: 70000 });
      expect(await piggy.availableNow(USER_A)).toBe(availableBefore);
      const [item] = (await service.list(USER_A, NOW)).items;
      expect(item).toMatchObject({ progressCents: 30000, fromPiggyCents: 30000 });
    });

    it("never assigns more than what is free, and a normal contribution has no cap", async () => {
      await virtualPiggy();
      const goal = await newGoal();
      await fromPiggy(goal.id, 90000);

      await expectAppError(fromPiggy(goal.id, 10001), "VALIDATION");
      await fromPiggy(goal.id, 10000);
      await add(goal.id, 900000);

      expect((await piggy.overview(USER_A)).freeCents).toBe(0);
      expect((await service.list(USER_A, NOW)).items[0]).toMatchObject({ progressCents: 1000000, fromPiggyCents: 100000 });
    });

    it("needs the Alcancía to be on", async () => {
      const goal = await newGoal();

      await expectAppError(fromPiggy(goal.id, 100), "VALIDATION");
      expect(await t.db.select().from(goalContributions)).toHaveLength(0);
    });

    it("works with an Alcancía that is an account: the balance of the account is the total", async () => {
      const [savings] = await t.db.insert(accounts).values({ userId: USER_A, name: "Ahorros", type: "bank", initialBalanceCents: 80000 }).returning();
      await piggy.save(USER_A, { piggyEnabled: true, piggyAccountId: savings.id, closingEnabled: false }, NOW);
      const goal = await newGoal();

      await fromPiggy(goal.id, 50000);
      await expectAppError(fromPiggy(goal.id, 30001), "VALIDATION");

      expect(await piggy.overview(USER_A)).toEqual({ totalCents: 80000, assignedCents: 50000, freeCents: 30000 });
    });

    it("gives back to the Alcancía with a withdrawal, never more than the goal got from it", async () => {
      await virtualPiggy();
      const goal = await newGoal();
      await fromPiggy(goal.id, 40000);
      await add(goal.id, 20000);

      await expectAppError(fromPiggy(goal.id, -40001), "VALIDATION");
      await fromPiggy(goal.id, -15000);

      expect(await piggy.overview(USER_A)).toMatchObject({ assignedCents: 25000, freeCents: 75000 });
      // A withdrawal that is not from the Alcancía does not touch it.
      await service.addContribution(USER_A, goal.id, { amountCents: -10000, date: "2026-12-05", note: null }, NOW);
      expect((await piggy.overview(USER_A)).assignedCents).toBe(25000);
    });

    it("only the free part can be released: what a goal holds stays set apart", async () => {
      await virtualPiggy();
      const goal = await newGoal();
      await fromPiggy(goal.id, 70000);

      await expectAppError(piggy.release(USER_A, { amountCents: 30001 }, NOW), "VALIDATION");
      await piggy.release(USER_A, { amountCents: 30000 }, NOW);

      expect(await piggy.overview(USER_A)).toEqual({ totalCents: 70000, assignedCents: 70000, freeCents: 0 });
    });

    it("editing and deleting an assigned contribution respects the free part and the goal's own balance", async () => {
      await virtualPiggy();
      const goal = await newGoal();
      const first = await fromPiggy(goal.id, 40000);

      await service.updateContribution(USER_A, first.id, { amountCents: 60000, date: "2026-12-05", note: null }, NOW);
      expect((await piggy.overview(USER_A)).assignedCents).toBe(60000);
      await expectAppError(service.updateContribution(USER_A, first.id, { amountCents: 100001, date: "2026-12-05", note: null }, NOW), "VALIDATION");
      // The source does not change when editing.
      await service.updateContribution(USER_A, first.id, { amountCents: 50000, fromPiggy: false, date: "2026-12-05", note: null }, NOW);
      expect((await t.db.select().from(goalContributions))[0].fromPiggy).toBe(true);

      await service.removeContribution(USER_A, first.id);
      expect((await piggy.overview(USER_A)).assignedCents).toBe(0);
    });

    it("archiving the goal gives back what it held, and bringing it back does not assign it again", async () => {
      await virtualPiggy();
      const goal = await newGoal();
      await fromPiggy(goal.id, 40000);

      await service.archive(USER_A, goal.id);
      expect(await piggy.overview(USER_A)).toMatchObject({ assignedCents: 0, freeCents: 100000 });

      await service.unarchive(USER_A, goal.id);
      expect(await piggy.overview(USER_A)).toMatchObject({ assignedCents: 0 });
      expect((await service.list(USER_A, NOW)).items[0]).toMatchObject({ progressCents: 40000, fromPiggyCents: 0 });
    });

    it("the Alcancía cannot be turned off or changed while goals hold money from it", async () => {
      await virtualPiggy();
      const goal = await newGoal();
      await fromPiggy(goal.id, 20000);

      const off = await expectAppError(piggy.save(USER_A, { piggyEnabled: false, piggyAccountId: null, closingEnabled: false }, NOW), "VALIDATION");
      expect(off.message).toMatch(/metas/);
      // Staying as it is (only changing the history) is fine.
      await piggy.save(USER_A, { piggyEnabled: true, piggyKind: "virtual", piggyAccountId: null, closingEnabled: true }, NOW);

      await service.removeContribution(USER_A, (await t.db.select().from(goalContributions))[0].id);
      await piggy.release(USER_A, { amountCents: 100000 }, NOW);
      await piggy.save(USER_A, { piggyEnabled: false, piggyAccountId: null, closingEnabled: false }, NOW);
    });

    it("keeps each person apart", async () => {
      await virtualPiggy();
      const goal = await newGoal();
      await fromPiggy(goal.id, 30000);

      expect(await piggy.overview(USER_B)).toEqual({ totalCents: 0, assignedCents: 0, freeCents: 0 });
      await expectAppError(fromPiggy(goal.id, 100, USER_B), "NOT_FOUND");
    });
  });
});
