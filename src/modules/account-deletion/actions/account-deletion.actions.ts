"use server";

import { z } from "zod";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth";
import { runAction } from "@/lib/run-action";

import { CONFIRMATION_INVALID_MESSAGE, DELETE_CONFIRMATION_WORD } from "../constants/account-deletion";
import { accountDeletionService } from "../services/account-deletion.service";

const deleteAccountSchema = z.object({
  confirmation: z.literal(DELETE_CONFIRMATION_WORD, CONFIRMATION_INVALID_MESSAGE),
});

/** Deletes the data and the Clerk user of the person signed in. It cannot be undone. */
export async function deleteAccountAction(input: unknown): Promise<ActionResult<null>> {
  return runAction(async () => {
    const userId = await requireUserId();
    deleteAccountSchema.parse(input);
    await accountDeletionService.deleteAccount(userId);
    return null;
  });
}
