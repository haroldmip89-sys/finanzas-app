"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth";
import { runAction } from "@/lib/run-action";

import { closePeriodSchema, closingIdSchema } from "../schemas/closing.schema";
import { closingsService } from "../services/closings.service";
import type { ClosingItem, ClosingNotices, PendingClosings } from "../types/closing.types";

export async function pendingClosingsAction(): Promise<ActionResult<PendingClosings>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return closingsService.pending(userId);
  });
}

export async function closePeriodAction(input: unknown): Promise<ActionResult<ClosingItem>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return closingsService.close(userId, closePeriodSchema.parse(input));
  });
}

export async function undoClosingAction(id: unknown): Promise<ActionResult<ClosingItem>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return closingsService.undo(userId, closingIdSchema.parse(id));
  });
}

export async function listClosingsAction(): Promise<ActionResult<ClosingItem[]>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return closingsService.list(userId);
  });
}

export async function closingNoticesAction(): Promise<ActionResult<ClosingNotices>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return closingsService.notices(userId);
  });
}

export async function markClosingSeenAction(id: unknown): Promise<ActionResult<null>> {
  return runAction(async () => {
    const userId = await requireUserId();
    await closingsService.markSeen(userId, closingIdSchema.parse(id));
    return null;
  });
}

export async function dismissClosingAction(id: unknown): Promise<ActionResult<null>> {
  return runAction(async () => {
    const userId = await requireUserId();
    await closingsService.dismiss(userId, closingIdSchema.parse(id));
    return null;
  });
}

export async function dismissAllClosingsAction(): Promise<ActionResult<null>> {
  return runAction(async () => {
    const userId = await requireUserId();
    await closingsService.dismissAll(userId);
    return null;
  });
}
