"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth";
import { runAction } from "@/lib/run-action";

import { piggySettingsSchema, reserveInputSchema, type PiggySettings } from "../schemas/piggy.schema";
import { piggyService } from "../services/piggy.service";

export async function getPiggySettingsAction(): Promise<ActionResult<PiggySettings>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return piggyService.get(userId);
  });
}

export async function savePiggySettingsAction(input: unknown): Promise<ActionResult<PiggySettings>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return piggyService.save(userId, piggySettingsSchema.parse(input));
  });
}

export async function reservePiggyAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return piggyService.reserve(userId, reserveInputSchema.parse(input));
  });
}
