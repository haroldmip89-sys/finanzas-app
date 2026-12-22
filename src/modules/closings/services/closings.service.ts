import { and, desc, eq, gte, isNull, lte, max } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
import { accounts, periodClosings, piggyMovements, transactions, transfers, userSettings } from "@/db/schema";
import type { Database } from "@/db/types";
import { addDays, periodRangeFor, todayInLima } from "@/lib/dates";
import { AppError, PG_UNIQUE_VIOLATION, pgErrorCode } from "@/lib/errors";
import { accountBalanceSql } from "@/modules/accounts/services/account-balance";
import { createPiggyService } from "@/modules/piggy/services/piggy.service";
import { aggregateTransactions } from "@/modules/transactions/services/transaction-totals";

import { BELL_LIMIT, CLOSING_MESSAGES, CLOSING_TRANSFER_NOTE, MAX_PENDING_PERIODS } from "../constants/closings";
import { closePeriodSchema, closingIdSchema, type ClosePeriodInput } from "../schemas/closing.schema";
import type { ClosingItem, ClosingNotices, ClosingRow, NextClosing, PendingClosings, PendingPeriod } from "../types/closing.types";

const withUnreserved = (row: ClosingRow): ClosingItem => ({
  ...row,
  // What was left without reserving: derived from the balance, so it can never disagree with it.
  unreservedCents: Math.max(row.balanceCents, 0) - row.reservedCents,
});

/** Period closings (spec 028a): the balance of each finished period, kept as a history. */
export function createClosingsService(db: Database) {
  const piggy = createPiggyService(db);

  async function settingsOf(userId: string) {
    const [row] = await db
      .select({
        startDay: userSettings.periodStartDay,
        closingEnabled: userSettings.closingEnabled,
        closingEnabledAt: userSettings.closingEnabledAt,
        piggyEnabled: userSettings.piggyEnabled,
        piggyAccountId: userSettings.piggyAccountId,
        piggyKind: userSettings.piggyKind,
      })
      .from(userSettings)
      .where(eq(userSettings.userId, userId));
    return row ?? { startDay: 1, closingEnabled: false, closingEnabledAt: null, piggyEnabled: false, piggyAccountId: null, piggyKind: "account" };
  }

  /**
   * The finished periods that were not closed yet, oldest first. They start the day after the last
   * closing (or in the period of the day the history was turned on) and never overlap, even if the
   * start day changed in between.
   */
  async function pendingPeriods(userId: string, now: Date = new Date()): Promise<PendingPeriod[]> {
    const settings = await settingsOf(userId);
    if (!settings.closingEnabled || !settings.closingEnabledAt) return [];

    const [last] = await db
      .select({ to: max(periodClosings.periodTo) })
      .from(periodClosings)
      .where(and(eq(periodClosings.userId, userId), isNull(periodClosings.revertedAt)));
    const today = todayInLima(now);
    let start = last?.to ? addDays(last.to, 1) : periodRangeFor(settings.startDay, settings.closingEnabledAt).from;

    const periods: PendingPeriod[] = [];
    while (periods.length < MAX_PENDING_PERIODS) {
      const end = periodRangeFor(settings.startDay, start).to;
      if (end >= today) break;
      periods.push({ from: start, to: end });
      start = addDays(end, 1);
    }
    return periods;
  }

  /** Income, expense and balance of a period, from the same totals as the balance card. */
  async function resultOf(exec: Database, userId: string, period: PendingPeriod): Promise<NextClosing> {
    const totals = await aggregateTransactions(
      exec,
      and(eq(transactions.userId, userId), gte(transactions.date, period.from), lte(transactions.date, period.to)),
    );
    return { ...period, incomeCents: totals.incomeCents, expenseCents: totals.expenseCents, balanceCents: totals.incomeCents - totals.expenseCents };
  }

  async function pending(userId: string, now: Date = new Date()): Promise<PendingClosings> {
    const periods = await pendingPeriods(userId, now);
    return { pendingCount: periods.length, next: periods[0] ? await resultOf(db, userId, periods[0]) : null };
  }

  async function findOwned(userId: string, id: string): Promise<ClosingRow> {
    const [row] = await db
      .select()
      .from(periodClosings)
      .where(and(eq(periodClosings.userId, userId), eq(periodClosings.id, closingIdSchema.parse(id))));
    if (!row) throw new AppError("NOT_FOUND", CLOSING_MESSAGES.notFound);
    return row;
  }

  /**
   * Closes the oldest pending period. The result is worked out here, never taken from the client.
   * The reservation (a real transfer) and the closing are saved together; closing the same period
   * again returns the closing that already exists instead of making a second transfer.
   */
  async function close(userId: string, input: ClosePeriodInput, now: Date = new Date()): Promise<ClosingItem> {
    const data = closePeriodSchema.parse(input);
    const settings = await settingsOf(userId);
    if (!settings.closingEnabled) throw new AppError("VALIDATION", CLOSING_MESSAGES.notEnabled);

    const [existing] = await db
      .select()
      .from(periodClosings)
      .where(and(eq(periodClosings.userId, userId), eq(periodClosings.periodFrom, data.from), isNull(periodClosings.revertedAt)));
    if (existing) return withUnreserved(existing);

    const periods = await pendingPeriods(userId, now);
    if (periods.length === 0) throw new AppError("VALIDATION", CLOSING_MESSAGES.nothingToClose);
    if (periods[0].from !== data.from) throw new AppError("CONFLICT", CLOSING_MESSAGES.oldestFirst);

    try {
      return await db.transaction(async (tx) => {
        // Inside the transaction, so the result and the closing are worked out from the same data.
        const result = await resultOf(tx, userId, periods[0]);
        let transferId: string | null = null;
        let piggyAccountId: string | null = null;

        const isVirtual = settings.piggyEnabled && settings.piggyKind === "virtual";

        if (data.reservedCents > 0) {
          if (!settings.piggyEnabled || (!isVirtual && !settings.piggyAccountId)) throw new AppError("VALIDATION", CLOSING_MESSAGES.reserveNeedsPiggy);
          if (data.reservedCents > Math.max(result.balanceCents, 0)) {
            throw new AppError("VALIDATION", CLOSING_MESSAGES.reserveTooBig, { reservedCents: CLOSING_MESSAGES.reserveTooBig });
          }
        }

        if (data.reservedCents > 0 && isVirtual) {
          // Virtual: no account and no transfer; never more than the money available now.
          if (data.reservedCents > Math.max(await piggy.availableNow(userId, tx), 0)) {
            throw new AppError("VALIDATION", CLOSING_MESSAGES.notEnoughAvailable, { reservedCents: CLOSING_MESSAGES.notEnoughAvailable });
          }
        } else if (data.reservedCents > 0) {
          if (!data.sourceAccountId) {
            throw new AppError("VALIDATION", CLOSING_MESSAGES.sourceRequired, { sourceAccountId: CLOSING_MESSAGES.sourceRequired });
          }
          if (!settings.piggyAccountId) throw new AppError("VALIDATION", CLOSING_MESSAGES.reserveNeedsPiggy);
          const [source] = await tx
            .select({ type: accounts.type, archivedAt: accounts.archivedAt, balanceCents: accountBalanceSql })
            .from(accounts)
            .where(and(eq(accounts.userId, userId), eq(accounts.id, data.sourceAccountId!)));
          if (!source || source.archivedAt !== null || source.type === "card" || data.sourceAccountId === settings.piggyAccountId) {
            throw new AppError("VALIDATION", CLOSING_MESSAGES.sourceInvalid, { sourceAccountId: CLOSING_MESSAGES.sourceInvalid });
          }
          if (source.balanceCents < data.reservedCents) {
            throw new AppError("VALIDATION", CLOSING_MESSAGES.notEnoughBalance, { reservedCents: CLOSING_MESSAGES.notEnoughBalance });
          }
          const [transfer] = await tx
            .insert(transfers)
            .values({
              userId,
              fromAccountId: data.sourceAccountId!,
              toAccountId: settings.piggyAccountId,
              amountCents: data.reservedCents,
              date: todayInLima(now),
              note: CLOSING_TRANSFER_NOTE,
            })
            .returning({ id: transfers.id });
          transferId = transfer.id;
          piggyAccountId = settings.piggyAccountId;
        }

        const [row] = await tx
          .insert(periodClosings)
          .values({
            userId,
            periodFrom: result.from,
            periodTo: result.to,
            startDay: settings.startDay,
            incomeCents: result.incomeCents,
            expenseCents: result.expenseCents,
            balanceCents: result.balanceCents,
            reservedCents: data.reservedCents,
            sourceAccountId: data.reservedCents > 0 && !isVirtual ? data.sourceAccountId : null,
            piggyAccountId,
            transferId,
            reservedVirtual: data.reservedCents > 0 && isVirtual,
          })
          .returning();
        if (data.reservedCents > 0 && isVirtual) {
          await tx.insert(piggyMovements).values({
            userId,
            kind: "reserve",
            amountCents: data.reservedCents,
            date: todayInLima(now),
            note: CLOSING_TRANSFER_NOTE,
            closingId: row.id,
          });
        }
        return withUnreserved(row);
      });
    } catch (error) {
      // A second request for the same period raced this one: the closing already exists.
      if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) {
        const [again] = await db
          .select()
          .from(periodClosings)
          .where(and(eq(periodClosings.userId, userId), eq(periodClosings.periodFrom, data.from), isNull(periodClosings.revertedAt)));
        if (again) return withUnreserved(again);
      }
      throw error;
    }
  }

  /** Undoes the last closing: its transfer (or virtual reservation) is deleted and it is marked as reverted (it stays in the history). */
  async function undo(userId: string, id: string, now: Date = new Date()): Promise<ClosingItem> {
    const closing = await findOwned(userId, id);
    if (closing.revertedAt) return withUnreserved(closing);

    const [last] = await db
      .select({ id: periodClosings.id })
      .from(periodClosings)
      .where(and(eq(periodClosings.userId, userId), isNull(periodClosings.revertedAt)))
      .orderBy(desc(periodClosings.periodFrom))
      .limit(1);
    if (last?.id !== closing.id) throw new AppError("CONFLICT", CLOSING_MESSAGES.onlyLastCanBeUndone);

    return db.transaction(async (tx) => {
      const [row] = await tx
        .update(periodClosings)
        .set({ transferId: null, revertedAt: now })
        .where(and(eq(periodClosings.userId, userId), eq(periodClosings.id, id)))
        .returning();
      // A virtual reservation goes with its closing.
      await tx.delete(piggyMovements).where(and(eq(piggyMovements.userId, userId), eq(piggyMovements.closingId, id)));
      if (closing.transferId) {
        await tx.delete(transfers).where(and(eq(transfers.userId, userId), eq(transfers.id, closing.transferId)));
      }
      return withUnreserved(row);
    });
  }

  async function list(userId: string): Promise<ClosingItem[]> {
    const rows = await db
      .select()
      .from(periodClosings)
      .where(eq(periodClosings.userId, userId))
      .orderBy(desc(periodClosings.periodFrom), desc(periodClosings.createdAt));
    return rows.map(withUnreserved);
  }

  /** What the bell shows: the closings whose notice was not taken off, newest first. */
  async function notices(userId: string): Promise<ClosingNotices> {
    const rows = await db
      .select()
      .from(periodClosings)
      .where(and(eq(periodClosings.userId, userId), isNull(periodClosings.notificationDismissedAt), isNull(periodClosings.revertedAt)))
      .orderBy(desc(periodClosings.periodFrom))
      .limit(BELL_LIMIT);
    return { items: rows.map(withUnreserved), unseenCount: rows.filter((r) => r.seenAt === null).length };
  }

  async function markSeen(userId: string, id: string, now: Date = new Date()): Promise<void> {
    await findOwned(userId, id);
    await db
      .update(periodClosings)
      .set({ seenAt: now })
      .where(and(eq(periodClosings.userId, userId), eq(periodClosings.id, id), isNull(periodClosings.seenAt)));
  }

  /** Takes a notice off the bell. The closing and its row in the history are not touched. */
  async function dismiss(userId: string, id: string, now: Date = new Date()): Promise<void> {
    await findOwned(userId, id);
    await db
      .update(periodClosings)
      .set({ notificationDismissedAt: now })
      .where(and(eq(periodClosings.userId, userId), eq(periodClosings.id, id), isNull(periodClosings.notificationDismissedAt)));
  }

  async function dismissAll(userId: string, now: Date = new Date()): Promise<void> {
    await db
      .update(periodClosings)
      .set({ notificationDismissedAt: now })
      .where(and(eq(periodClosings.userId, userId), isNull(periodClosings.notificationDismissedAt)));
  }

  /** True when a transfer was made by a closing, so it cannot be edited or deleted on its own. */
  async function isClosingTransfer(userId: string, transferId: string): Promise<boolean> {
    const [row] = await db
      .select({ id: periodClosings.id })
      .from(periodClosings)
      .where(and(eq(periodClosings.userId, userId), eq(periodClosings.transferId, transferId)))
      .limit(1);
    return Boolean(row);
  }

  return { pendingPeriods, pending, close, undo, list, notices, markSeen, dismiss, dismissAll, isClosingTransfer };
}

export const closingsService = createClosingsService(defaultDb);
