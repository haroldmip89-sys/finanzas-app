import { clerkClient } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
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
import type { Database } from "@/db/types";
import { AppError } from "@/lib/errors";

import { IDENTITY_FAILED_MESSAGE } from "../constants/account-deletion";

/**
 * Every table that keeps rows of one person, in the order they can be emptied:
 * the ones that point to others first (foreign keys are `restrict`). A test checks
 * that no table with a `user_id` column is missing here.
 */
export const USER_DATA_TABLES = [
  piggyMovements,
  periodClosings,
  transactions,
  transfers,
  budgets,
  avoidedPurchases,
  goalContributions,
  entryBatches,
  goals,
  userSettings,
  accounts,
  categories,
] as const;

type DeleteIdentity = (userId: string) => Promise<void>;

/** Removes the person from Clerk, which frees their email and their Google account. */
async function deleteClerkUser(userId: string): Promise<void> {
  const client = await clerkClient();
  await client.users.deleteUser(userId);
}

/**
 * Deletes everything of one person: first all their data in one transaction (all
 * or nothing), then their identity. If the identity step fails the data is already
 * gone, so trying again is safe.
 */
export function createAccountDeletionService(db: Database, deleteIdentity: DeleteIdentity) {
  async function deleteAllData(userId: string): Promise<void> {
    await db.transaction(async (tx) => {
      for (const table of USER_DATA_TABLES) {
        await tx.delete(table).where(eq(table.userId, userId));
      }
    });
  }

  async function deleteAccount(userId: string): Promise<void> {
    await deleteAllData(userId);
    try {
      await deleteIdentity(userId);
    } catch {
      // The reason (Clerk's response) is not shown: it can carry details of the account.
      throw new AppError("INTERNAL", IDENTITY_FAILED_MESSAGE);
    }
  }

  return { deleteAllData, deleteAccount };
}

export const accountDeletionService = createAccountDeletionService(defaultDb, deleteClerkUser);
