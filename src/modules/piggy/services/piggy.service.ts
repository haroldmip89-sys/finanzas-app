import { and, eq } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
import { accounts, transfers, userSettings } from "@/db/schema";
import type { Database } from "@/db/types";
import { todayInLima } from "@/lib/dates";
import { AppError } from "@/lib/errors";
import { accountBalanceSql } from "@/modules/accounts/services/account-balance";

import { PIGGY_MESSAGES, RESERVE_TEXTS } from "../constants/piggy";
import {
  piggySettingsSchema,
  reserveInputSchema,
  type PiggySettings,
  type PiggySettingsInput,
  type ReserveInput,
} from "../schemas/piggy.schema";

const OFF: PiggySettings = { piggyEnabled: false, piggyAccountId: null, closingEnabled: false, closingEnabledAt: null };

/** The piggy bank: a real account that holds the saving, and the reservations into it (spec 028a). */
export function createPiggyService(db: Database) {
  async function get(userId: string): Promise<PiggySettings> {
    const [row] = await db
      .select({
        piggyEnabled: userSettings.piggyEnabled,
        piggyAccountId: userSettings.piggyAccountId,
        closingEnabled: userSettings.closingEnabled,
        closingEnabledAt: userSettings.closingEnabledAt,
      })
      .from(userSettings)
      .where(eq(userSettings.userId, userId));
    return row ?? { ...OFF };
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
    const accountId = data.piggyEnabled ? data.piggyAccountId : null;
    if (accountId) await assertEligiblePiggy(userId, accountId);

    const current = await get(userId);
    // Only the periods that end after the day it was turned on can be closed.
    const closingEnabledAt = data.closingEnabled && !current.closingEnabled ? todayInLima(now) : current.closingEnabledAt;
    const values = {
      piggyEnabled: data.piggyEnabled,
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
    return settings.piggyEnabled && settings.piggyAccountId === accountId;
  }

  return { get, save, reserve, isActivePiggy };
}

export const piggyService = createPiggyService(defaultDb);
