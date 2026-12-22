"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth";
import { runAction } from "@/lib/run-action";

import {
  piggySettingsSchema,
  reserveInputSchema,
  virtualMoveSchema,
  type PiggyMovement,
  type PiggyOverview,
  type PiggySettings,
} from "../schemas/piggy.schema";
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

export async function incomeAccountIdsAction(): Promise<ActionResult<string[]>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return piggyService.incomeAccountIds(userId);
  });
}

export async function reserveVirtualAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return piggyService.reserveVirtual(userId, virtualMoveSchema.parse(input));
  });
}

export async function releaseVirtualAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return piggyService.release(userId, virtualMoveSchema.parse(input));
  });
}

export async function virtualBalanceAction(): Promise<ActionResult<number>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return piggyService.virtualBalance(userId);
  });
}

export async function piggyMovementsAction(): Promise<ActionResult<PiggyMovement[]>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return piggyService.movements(userId);
  });
}

export async function piggyOverviewAction(): Promise<ActionResult<PiggyOverview>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return piggyService.overview(userId);
  });
}
