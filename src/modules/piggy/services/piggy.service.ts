import { and, desc, eq, gte, isNull, ne, sql } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
import { accounts, categories, goalContributions, goals, piggyMovements, transactions, transfers, userSettings } from "@/db/schema";
import type { Database } from "@/db/types";
import { addDays, todayInLima } from "@/lib/dates";
import { AppError } from "@/lib/errors";
import { formatPen } from "@/lib/money";
import { computeAvailableMoney } from "@/modules/available-money/available-money";
import { ACCOUNT_USAGE_DAYS } from "@/modules/accounts/constants/account-usage";
import { accountBalanceSql } from "@/modules/accounts/services/account-balance";

import { PIGGY_MESSAGES, RESERVE_TEXTS } from "../constants/piggy";
import {
  piggySettingsSchema,
  reserveInputSchema,
  virtualMoveSchema,
  type PiggyMovement,
  type PiggyOverview,
  type PiggySettings,
  type PiggySettingsInput,
  type ReserveInput,
  type VirtualMoveInput,
} from "../schemas/piggy.schema";

const OFF: PiggySettings = { piggyEnabled: false, piggyKind: "account", piggyAccountId: null, closingEnabled: false, closingEnabledAt: null };

/** How many movements of the virtual piggy bank the page lists. */
const MOVEMENTS_LIMIT = 15;

type Executor = Pick<Database, "select" | "insert">;

/** The piggy bank: a real account that holds the saving, and the reservations into it (spec 028a). */
export function createPiggyService(db: Database) {
  async function get(userId: string, exec: Executor = db): Promise<PiggySettings> {
    const [row] = await exec
      .select({
        piggyEnabled: userSettings.piggyEnabled,
        piggyKind: userSettings.piggyKind,
        piggyAccountId: userSettings.piggyAccountId,
        closingEnabled: userSettings.closingEnabled,
        closingEnabledAt: userSettings.closingEnabledAt,
      })
      .from(userSettings)
      .where(eq(userSettings.userId, userId));
    return row ? { ...row, piggyKind: row.piggyKind === "virtual" ? "virtual" : "account" } : { ...OFF };
  }

  /** What is set apart in the virtual piggy bank: reserved minus released. Derived, never stored. */
  async function virtualBalance(userId: string, exec: Executor = db): Promise<number> {
    const [row] = await exec
      .select({
        total: sql<number>`coalesce(sum(case when ${piggyMovements.kind} = 'reserve' then ${piggyMovements.amountCents} else -${piggyMovements.amountCents} end), 0)`.mapWith(Number),
      })
      .from(piggyMovements)
      .where(eq(piggyMovements.userId, userId));
    return row?.total ?? 0;
  }

  /**
   * What the person assigned from the piggy bank to goals that are not archived (spec 028b):
   * contributions minus withdrawals marked as coming from it. Derived, never stored.
   */
  async function assignedToGoals(userId: string, exec: Executor = db): Promise<number> {
    const [row] = await exec
      .select({ total: sql<number>`coalesce(sum(${goalContributions.amountCents}), 0)`.mapWith(Number) })
      .from(goalContributions)
      .innerJoin(goals, and(eq(goals.id, goalContributions.goalId), eq(goals.userId, goalContributions.userId)))
      .where(and(eq(goalContributions.userId, userId), eq(goalContributions.fromPiggy, true), ne(goals.status, "archived")));
    return row?.total ?? 0;
  }

  /** The total of the piggy bank: what is set apart (virtual) or the balance of its account. 0 when it is off. */
  async function totalOf(userId: string, exec: Executor = db): Promise<number> {
    const settings = await get(userId, exec);
    if (!settings.piggyEnabled) return 0;
    if (settings.piggyKind === "virtual") return virtualBalance(userId, exec);
    if (!settings.piggyAccountId) return 0;
    const [row] = await exec
      .select({ balanceCents: accountBalanceSql })
      .from(accounts)
      .where(and(eq(accounts.userId, userId), eq(accounts.id, settings.piggyAccountId)));
    return row?.balanceCents ?? 0;
  }

  /** What can still be assigned or released: the total minus what goals already hold. May be negative. */
  async function free(userId: string, exec: Executor = db): Promise<number> {
    return (await totalOf(userId, exec)) - (await assignedToGoals(userId, exec));
  }

  /** The three figures of the piggy bank for its card. */
  async function overview(userId: string): Promise<PiggyOverview> {
    const [totalCents, assignedCents] = await Promise.all([totalOf(userId), assignedToGoals(userId)]);
    return { totalCents, assignedCents, freeCents: totalCents - assignedCents };
  }

  /** The money available now (what the main card shows), worked out inside the same transaction. */
  async function availableNow(userId: string, exec: Executor = db): Promise<number> {
    const rows = await exec
      .select({
        type: accounts.type,
        archivedAt: accounts.archivedAt,
        includeInAvailable: accounts.includeInAvailable,
        balanceCents: accountBalanceSql,
      })
      .from(accounts)
      .where(eq(accounts.userId, userId));
    return computeAvailableMoney(rows, new Date(), await virtualBalance(userId, exec)).availableCents;
  }

  /** The piggy bank must be an active account of the person that is not a credit card. */
  async function assertEligiblePiggy(userId: string, accountId: string) {
    const [account] = await db
      .select({ type: accounts.type, archivedAt: accounts.archivedAt })
      .from(accounts)
      .where(and(eq(accounts.userId, userId), eq(accounts.id, accountId)));
    if (!account || account.archivedAt !== null || account.type === "card") {
      throw new AppError("VALIDATION", PIGGY_MESSAGES.accountInvalid, { piggyAccountId: PIGGY_MESSAGES.accountInvalid });
    }
  }

  /**
   * Turns the piggy bank and the history of closings on or off. Designating the account switches
   * off "include in available money" for it. Turning it off moves no money.
   */
  async function save(userId: string, input: PiggySettingsInput, now: Date = new Date()): Promise<PiggySettings> {
    const data = piggySettingsSchema.parse(input);
    const kind = data.piggyKind ?? "account";
    // A virtual piggy bank has no account; an account one is off when the function is off.
    const accountId = data.piggyEnabled && kind === "account" ? data.piggyAccountId : null;
    if (accountId) await assertEligiblePiggy(userId, accountId);

    const current = await get(userId);
    // Goals that hold money from the piggy bank keep it: turning it off or changing the way needs it back first.
    if (current.piggyEnabled && (!data.piggyEnabled || kind !== current.piggyKind) && (await assignedToGoals(userId)) > 0) {
      throw new AppError("VALIDATION", PIGGY_MESSAGES.assignedToGoals);
    }
    // Money still set apart virtually must be released before changing the way of saving or turning it off.
    const keepsVirtual = data.piggyEnabled && kind === "virtual";
    if (!keepsVirtual) {
      const balance = await virtualBalance(userId);
      if (balance > 0) throw new AppError("VALIDATION", PIGGY_MESSAGES.releaseFirst(formatPen(balance)));
    }
    // Only the periods that end after the day it was turned on can be closed.
    const closingEnabledAt = data.closingEnabled && !current.closingEnabled ? todayInLima(now) : current.closingEnabledAt;
    const values = {
      piggyEnabled: data.piggyEnabled,
      piggyKind: kind,
      piggyAccountId: accountId,
      closingEnabled: data.closingEnabled,
      closingEnabledAt,
    };

    await db.transaction(async (tx) => {
      await tx.insert(userSettings).values({ userId, ...values }).onConflictDoUpdate({ target: userSettings.userId, set: values });
      // The saving is not money to spend: it stays out of the available money.
      if (accountId) {
        await tx
          .update(accounts)
          .set({ includeInAvailable: false })
          .where(and(eq(accounts.userId, userId), eq(accounts.id, accountId)));
      }
    });
    return get(userId);
  }

  /** Moves money from an account to the piggy bank with a real transfer, never more than the balance of the origin. */
  async function reserve(userId: string, input: ReserveInput, now: Date = new Date()): Promise<{ id: string }> {
    const data = reserveInputSchema.parse(input);
    const settings = await get(userId);
    if (!settings.piggyEnabled || !settings.piggyAccountId) {
      throw new AppError("VALIDATION", PIGGY_MESSAGES.notEnabled);
    }
    const piggyId = settings.piggyAccountId;

    return db.transaction(async (tx) => {
      const [source] = await tx
        .select({ type: accounts.type, archivedAt: accounts.archivedAt, balanceCents: accountBalanceSql })
        .from(accounts)
        .where(and(eq(accounts.userId, userId), eq(accounts.id, data.sourceAccountId)));
      if (!source || source.archivedAt !== null || source.type === "card" || data.sourceAccountId === piggyId) {
        throw new AppError("VALIDATION", PIGGY_MESSAGES.sourceInvalid, { sourceAccountId: PIGGY_MESSAGES.sourceInvalid });
      }
      if (source.balanceCents < data.amountCents) {
        throw new AppError("VALIDATION", PIGGY_MESSAGES.notEnoughBalance, { amountCents: PIGGY_MESSAGES.notEnoughBalance });
      }
      const [row] = await tx
        .insert(transfers)
        .values({
          userId,
          fromAccountId: data.sourceAccountId,
          toAccountId: piggyId,
          amountCents: data.amountCents,
          date: todayInLima(now),
          note: RESERVE_TEXTS.note,
        })
        .returning({ id: transfers.id });
      return row;
    });
  }

  /** True when the account is the piggy bank of the person and the function is on. */
  async function isActivePiggy(userId: string, accountId: string): Promise<boolean> {
    const settings = await get(userId);
    return settings.piggyEnabled && settings.piggyKind === "account" && settings.piggyAccountId === accountId;
  }

  async function assertVirtual(userId: string) {
    const settings = await get(userId);
    if (!settings.piggyEnabled || settings.piggyKind !== "virtual") throw new AppError("VALIDATION", PIGGY_MESSAGES.notVirtual);
  }

  /** Sets money apart in the virtual piggy bank: no account changes, never more than the money available. */
  async function reserveVirtual(userId: string, input: VirtualMoveInput, now: Date = new Date()): Promise<{ id: string }> {
    const data = virtualMoveSchema.parse(input);
    await assertVirtual(userId);

    return db.transaction(async (tx) => {
      if (data.amountCents > Math.max(await availableNow(userId, tx), 0)) {
        throw new AppError("VALIDATION", PIGGY_MESSAGES.notEnoughAvailable, { amountCents: PIGGY_MESSAGES.notEnoughAvailable });
      }
      const [row] = await tx
        .insert(piggyMovements)
        .values({ userId, kind: "reserve", amountCents: data.amountCents, date: todayInLima(now), note: RESERVE_TEXTS.note })
        .returning({ id: piggyMovements.id });
      return row;
    });
  }

  /** Takes money out of the virtual piggy bank, never more than it holds. */
  async function release(userId: string, input: VirtualMoveInput, now: Date = new Date()): Promise<{ id: string }> {
    const data = virtualMoveSchema.parse(input);
    await assertVirtual(userId);

    return db.transaction(async (tx) => {
      // Only what is free can be released: what goals hold stays set apart.
      if (data.amountCents > Math.max(await free(userId, tx), 0)) {
        throw new AppError("VALIDATION", PIGGY_MESSAGES.notEnoughInPiggy, { amountCents: PIGGY_MESSAGES.notEnoughInPiggy });
      }
      const [row] = await tx
        .insert(piggyMovements)
        .values({ userId, kind: "release", amountCents: data.amountCents, date: todayInLima(now), note: RESERVE_TEXTS.releaseNote })
        .returning({ id: piggyMovements.id });
      return row;
    });
  }

  /** The latest movements of the virtual piggy bank, newest first. */
  async function movements(userId: string): Promise<PiggyMovement[]> {
    const rows = await db
      .select()
      .from(piggyMovements)
      .where(eq(piggyMovements.userId, userId))
      .orderBy(desc(piggyMovements.date), desc(piggyMovements.createdAt))
      .limit(MOVEMENTS_LIMIT);
    return rows.map((row) => ({
      id: row.id,
      kind: row.kind === "release" ? "release" : "reserve",
      amountCents: row.amountCents,
      date: row.date,
      note: row.note,
      fromClosing: row.closingId !== null,
    }));
  }

  /**
   * The accounts that received income in the last 90 days (balance adjustments do not count). The
   * page warns when the piggy bank is one of them: it is left out of the available money, so
   * what arrives there would not be counted.
   */
  async function incomeAccountIds(userId: string, now: Date = new Date()): Promise<string[]> {
    const since = addDays(todayInLima(now), -ACCOUNT_USAGE_DAYS);
    const rows = await db
      .selectDistinct({ accountId: transactions.accountId })
      .from(transactions)
      .innerJoin(categories, and(eq(categories.id, transactions.categoryId), eq(categories.userId, transactions.userId)))
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, "income"),
          gte(transactions.date, since),
          isNull(categories.systemKey),
        ),
      );
    return rows.map((row) => row.accountId);
  }

  return { get, save, reserve, reserveVirtual, release, movements, virtualBalance, availableNow, assignedToGoals, free, overview, isActivePiggy, incomeAccountIds };
}

export const piggyService = createPiggyService(defaultDb);
