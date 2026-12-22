import { and, desc, eq, sql } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
import { goalContributions, goals } from "@/db/schema";
import type { Database } from "@/db/types";
import { currentMonthRange, todayInLima } from "@/lib/dates";
import { AppError } from "@/lib/errors";
import { createPiggyService } from "@/modules/piggy/services/piggy.service";

import {
  CONTRIBUTION_NOT_FOUND_MESSAGE,
  FROM_PIGGY_MESSAGES,
  GOAL_ARCHIVED_MESSAGE,
  GOAL_HAS_CONTRIBUTIONS_MESSAGE,
  GOAL_NOT_FOUND_MESSAGE,
  REMOVE_CONTRIBUTION_BELOW_ZERO_MESSAGE,
  WITHDRAWAL_TOO_BIG_MESSAGE,
} from "../constants/goals";
import { isAchieved, paceOf, percentOf, progressOf, remainingOf } from "../goals-math";
import {
  contributionInputSchema,
  goalInputSchema,
  type ContributionInput,
  type GoalInput,
} from "../schemas/goal.schema";
import type { Goal, GoalContribution, GoalItem, GoalsOverview } from "../types/goal.types";

type Executor = Pick<Database, "select" | "insert" | "update" | "delete">;

function validationError(field: string, message: string): AppError {
  return new AppError("VALIDATION", "Revisa los datos ingresados.", { [field]: message });
}

/**
 * Savings goals and their contributions. They are NOT financial movements:
 * this service never touches transactions, balances, budgets or available money.
 */
export function createGoalsService(db: Database) {
  const piggy = createPiggyService(db);
  const ownedGoal = (userId: string, id: string) =>
    and(eq(goals.userId, userId), eq(goals.id, id));
  const ownedContribution = (userId: string, id: string) =>
    and(eq(goalContributions.userId, userId), eq(goalContributions.id, id));

  function assertNotFuture(date: string, now: Date) {
    if (date > todayInLima(now)) throw validationError("date", "La fecha no puede ser futura.");
  }

  function assertTargetDateNotPast(targetDate: string | null, now: Date) {
    if (targetDate && targetDate < todayInLima(now)) {
      throw validationError("targetDate", "La fecha objetivo no puede ser pasada.");
    }
  }

  async function netOf(tx: Executor, userId: string, goalId: string): Promise<number> {
    const [row] = await tx
      .select({ net: sql<number>`coalesce(sum(${goalContributions.amountCents}), 0)::float8` })
      .from(goalContributions)
      .where(and(eq(goalContributions.userId, userId), eq(goalContributions.goalId, goalId)));
    return row?.net ?? 0;
  }

  /** What the goal holds from the piggy bank: contributions minus withdrawals marked as coming from it. */
  async function backedNetOf(tx: Executor, userId: string, goalId: string): Promise<number> {
    const [row] = await tx
      .select({ net: sql<number>`coalesce(sum(${goalContributions.amountCents}), 0)::float8` })
      .from(goalContributions)
      .where(and(eq(goalContributions.userId, userId), eq(goalContributions.goalId, goalId), eq(goalContributions.fromPiggy, true)));
    return row?.net ?? 0;
  }

  /**
   * A change of `delta` cents in what a goal holds from the piggy bank: it never goes below 0 for the
   * goal, and what is added never passes what the piggy bank has free. Normal contributions have no cap.
   */
  async function assertBacked(tx: Executor, userId: string, goalId: string, delta: number) {
    if ((await backedNetOf(tx, userId, goalId)) + delta < 0) {
      throw validationError("amount", FROM_PIGGY_MESSAGES.givesBackTooMuch);
    }
    if (delta > 0 && delta > Math.max(await piggy.free(userId, tx), 0)) {
      throw validationError("amount", FROM_PIGGY_MESSAGES.notEnoughFree);
    }
  }

  async function loadGoal(tx: Executor, userId: string, id: string): Promise<Goal> {
    const [goal] = await tx.select().from(goals).where(ownedGoal(userId, id));
    if (!goal) throw new AppError("NOT_FOUND", GOAL_NOT_FOUND_MESSAGE);
    return goal;
  }

  /** Active or achieved follows the progress; an archived goal stays archived. */
  async function syncStatus(tx: Executor, userId: string, goal: Goal): Promise<void> {
    if (goal.status === "archived") return;
    const net = await netOf(tx, userId, goal.id);
    const status = isAchieved(net, goal.targetCents) ? "achieved" : "active";
    if (status !== goal.status) {
      await tx.update(goals).set({ status }).where(ownedGoal(userId, goal.id));
    }
  }

  async function list(userId: string, now: Date = new Date()): Promise<GoalsOverview> {
    const month = currentMonthRange(now);
    const today = todayInLima(now);

    const rows = await db
      .select({
        goal: goals,
        net: sql<number>`coalesce(sum(${goalContributions.amountCents}), 0)::float8`,
        monthNet: sql<number>`coalesce(sum(${goalContributions.amountCents}) filter (where ${goalContributions.date} >= ${month.from}::date and ${goalContributions.date} <= ${month.to}::date), 0)::float8`,
        count: sql<number>`count(${goalContributions.id})::int`,
        fromPiggy: sql<number>`coalesce(sum(${goalContributions.amountCents}) filter (where ${goalContributions.fromPiggy}), 0)::float8`,
      })
      .from(goals)
      .leftJoin(goalContributions, eq(goalContributions.goalId, goals.id))
      .where(eq(goals.userId, userId))
      .groupBy(goals.id)
      .orderBy(desc(goals.createdAt));

    const items: GoalItem[] = rows.map(({ goal, net, monthNet, count, fromPiggy }) => {
      const progressCents = progressOf(net);
      return {
        id: goal.id,
        name: goal.name,
        targetCents: goal.targetCents,
        targetDate: goal.targetDate,
        note: goal.note,
        status: goal.status,
        progressCents,
        percent: percentOf(progressCents, goal.targetCents),
        remainingCents: remainingOf(progressCents, goal.targetCents),
        monthNetCents: monthNet,
        contributionCount: count,
        fromPiggyCents: Math.max(fromPiggy, 0),
        pace: paceOf(progressCents, goal.targetCents, goal.targetDate, today),
      };
    });

    const open = items.filter((i) => i.status !== "archived");
    return {
      items,
      totals: {
        activeCount: items.filter((i) => i.status === "active").length,
        achievedCount: items.filter((i) => i.status === "achieved").length,
        progressCents: open.reduce((sum, i) => sum + i.progressCents, 0),
      },
    };
  }

  async function create(userId: string, input: GoalInput, now: Date = new Date()): Promise<Goal> {
    const data = goalInputSchema.parse(input);
    assertTargetDateNotPast(data.targetDate, now);
    const [row] = await db.insert(goals).values({ userId, ...data }).returning();
    return row;
  }

  async function update(
    userId: string,
    id: string,
    input: GoalInput,
    now: Date = new Date(),
  ): Promise<Goal> {
    const data = goalInputSchema.parse(input);

    return db.transaction(async (tx) => {
      const current = await loadGoal(tx, userId, id);
      // A date that was already set may stay as it is, even if it has passed.
      if (data.targetDate !== current.targetDate) assertTargetDateNotPast(data.targetDate, now);
      const [row] = await tx.update(goals).set(data).where(ownedGoal(userId, id)).returning();
      await syncStatus(tx, userId, row);
      return loadGoal(tx, userId, id);
    });
  }

  /** Archiving gives back to the piggy bank what the goal held from it; coming back does not assign it again. */
  async function archive(userId: string, id: string): Promise<Goal> {
    return db.transaction(async (tx) => {
      const [row] = await tx.update(goals).set({ status: "archived" }).where(ownedGoal(userId, id)).returning();
      if (!row) throw new AppError("NOT_FOUND", GOAL_NOT_FOUND_MESSAGE);
      await tx
        .update(goalContributions)
        .set({ fromPiggy: false })
        .where(and(eq(goalContributions.userId, userId), eq(goalContributions.goalId, id), eq(goalContributions.fromPiggy, true)));
      return row;
    });
  }

  async function unarchive(userId: string, id: string): Promise<Goal> {
    return db.transaction(async (tx) => {
      const goal = await loadGoal(tx, userId, id);
      await tx.update(goals).set({ status: "active" }).where(ownedGoal(userId, id));
      // It comes back as active, or as achieved if the progress already reaches the target.
      await syncStatus(tx, userId, { ...goal, status: "active" });
      return loadGoal(tx, userId, id);
    });
  }

  /** Only a goal without contributions can be deleted; otherwise it is archived. */
  async function remove(userId: string, id: string): Promise<void> {
    await db.transaction(async (tx) => {
      await loadGoal(tx, userId, id);
      const [used] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(goalContributions)
        .where(and(eq(goalContributions.userId, userId), eq(goalContributions.goalId, id)));
      if ((used?.count ?? 0) > 0) throw new AppError("IN_USE", GOAL_HAS_CONTRIBUTIONS_MESSAGE);
      await tx.delete(goals).where(ownedGoal(userId, id));
    });
  }

  async function listContributions(userId: string, goalId: string): Promise<GoalContribution[]> {
    await loadGoal(db, userId, goalId);
    return db
      .select()
      .from(goalContributions)
      .where(and(eq(goalContributions.userId, userId), eq(goalContributions.goalId, goalId)))
      .orderBy(desc(goalContributions.date), desc(goalContributions.createdAt));
  }

  async function addContribution(
    userId: string,
    goalId: string,
    input: ContributionInput,
    now: Date = new Date(),
  ): Promise<GoalContribution> {
    const data = contributionInputSchema.parse(input);
    assertNotFuture(data.date, now);

    return db.transaction(async (tx) => {
      const goal = await loadGoal(tx, userId, goalId);
      if (goal.status === "archived") throw new AppError("CONFLICT", GOAL_ARCHIVED_MESSAGE);

      const net = await netOf(tx, userId, goalId);
      if (net + data.amountCents < 0) throw validationError("amount", WITHDRAWAL_TOO_BIG_MESSAGE);
      if (data.fromPiggy) {
        if (!(await piggy.get(userId, tx)).piggyEnabled) throw validationError("fromPiggy", FROM_PIGGY_MESSAGES.piggyOff);
        await assertBacked(tx, userId, goalId, data.amountCents);
      }

      const [row] = await tx
        .insert(goalContributions)
        .values({ userId, goalId, ...data, fromPiggy: data.fromPiggy === true })
        .returning();
      await syncStatus(tx, userId, goal);
      return row;
    });
  }

  async function updateContribution(
    userId: string,
    id: string,
    input: ContributionInput,
    now: Date = new Date(),
  ): Promise<GoalContribution> {
    const data = contributionInputSchema.parse(input);
    assertNotFuture(data.date, now);

    return db.transaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(goalContributions)
        .where(ownedContribution(userId, id));
      if (!current) throw new AppError("NOT_FOUND", CONTRIBUTION_NOT_FOUND_MESSAGE);

      const goal = await loadGoal(tx, userId, current.goalId);
      const net = await netOf(tx, userId, goal.id);
      if (net - current.amountCents + data.amountCents < 0) {
        throw validationError("amount", WITHDRAWAL_TOO_BIG_MESSAGE);
      }
      // The source cannot be changed afterwards: only the amount, the date and the note.
      if (current.fromPiggy) await assertBacked(tx, userId, goal.id, data.amountCents - current.amountCents);
      const changes = { amountCents: data.amountCents, date: data.date, note: data.note };
      const [row] = await tx
        .update(goalContributions)
        .set(changes)
        .where(ownedContribution(userId, id))
        .returning();
      await syncStatus(tx, userId, goal);
      return row;
    });
  }

  async function removeContribution(userId: string, id: string): Promise<void> {
    await db.transaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(goalContributions)
        .where(ownedContribution(userId, id));
      if (!current) throw new AppError("NOT_FOUND", CONTRIBUTION_NOT_FOUND_MESSAGE);

      const goal = await loadGoal(tx, userId, current.goalId);
      const net = await netOf(tx, userId, goal.id);
      if (net - current.amountCents < 0) {
        throw new AppError("CONFLICT", REMOVE_CONTRIBUTION_BELOW_ZERO_MESSAGE);
      }
      if (current.fromPiggy) await assertBacked(tx, userId, goal.id, -current.amountCents);
      await tx.delete(goalContributions).where(ownedContribution(userId, id));
      await syncStatus(tx, userId, goal);
    });
  }

  return {
    list,
    create,
    update,
    archive,
    unarchive,
    remove,
    listContributions,
    addContribution,
    updateContribution,
    removeContribution,
  };
}

export const goalsService = createGoalsService(defaultDb);
