"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth";
import { runAction } from "@/lib/run-action";

import { periodSettingsSchema, type PeriodSettings } from "../schemas/period.schema";
import { periodService } from "../services/period.service";

export async function getPeriodSettingsAction(): Promise<ActionResult<PeriodSettings>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return periodService.get(userId);
  });
}

export async function savePeriodSettingsAction(input: unknown): Promise<ActionResult<PeriodSettings>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return periodService.save(userId, periodSettingsSchema.parse(input));
  });
}
