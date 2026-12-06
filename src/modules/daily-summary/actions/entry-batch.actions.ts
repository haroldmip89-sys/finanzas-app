"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth";
import { runAction } from "@/lib/run-action";

import { entryBatchSchema, type EntryBatchResult } from "../schemas/entry-batch.schema";
import { entryBatchService } from "../services/entry-batch.service";

export async function createEntryBatchAction(input: unknown): Promise<ActionResult<EntryBatchResult>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return entryBatchService.create(userId, entryBatchSchema.parse(input));
  });
}
