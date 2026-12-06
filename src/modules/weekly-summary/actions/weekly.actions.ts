"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth";
import { runAction } from "@/lib/run-action";

import { weekStartSchema } from "../schemas/weekly.schema";
import { weeklySummaryService } from "../services/weekly-summary.service";
import type { WeeklySummary } from "../types/weekly.types";

export async function weeklySummaryAction(weekStart: unknown): Promise<ActionResult<WeeklySummary>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return weeklySummaryService.summary(userId, weekStartSchema.parse(weekStart));
  });
}
