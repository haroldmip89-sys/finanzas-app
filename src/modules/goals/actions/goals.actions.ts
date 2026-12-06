"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth";
import { runAction } from "@/lib/run-action";

import {
  contributionIdSchema,
  contributionInputSchema,
  goalIdSchema,
  goalInputSchema,
} from "../schemas/goal.schema";
import { goalsService } from "../services/goals.service";
import type { Goal, GoalContribution, GoalsOverview } from "../types/goal.types";

export async function listGoalsAction(): Promise<ActionResult<GoalsOverview>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return goalsService.list(userId);
  });
}

export async function createGoalAction(input: unknown): Promise<ActionResult<Goal>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return goalsService.create(userId, goalInputSchema.parse(input));
  });
}

export async function updateGoalAction(id: unknown, input: unknown): Promise<ActionResult<Goal>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return goalsService.update(userId, goalIdSchema.parse(id), goalInputSchema.parse(input));
  });
}

export async function archiveGoalAction(id: unknown): Promise<ActionResult<Goal>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return goalsService.archive(userId, goalIdSchema.parse(id));
  });
}

export async function unarchiveGoalAction(id: unknown): Promise<ActionResult<Goal>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return goalsService.unarchive(userId, goalIdSchema.parse(id));
  });
}

export async function deleteGoalAction(id: unknown): Promise<ActionResult<null>> {
  return runAction(async () => {
    const userId = await requireUserId();
    await goalsService.remove(userId, goalIdSchema.parse(id));
    return null;
  });
}

export async function listContributionsAction(
  goalId: unknown,
): Promise<ActionResult<GoalContribution[]>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return goalsService.listContributions(userId, goalIdSchema.parse(goalId));
  });
}

export async function addContributionAction(
  goalId: unknown,
  input: unknown,
): Promise<ActionResult<GoalContribution>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return goalsService.addContribution(
      userId,
      goalIdSchema.parse(goalId),
      contributionInputSchema.parse(input),
    );
  });
}

export async function updateContributionAction(
  id: unknown,
  input: unknown,
): Promise<ActionResult<GoalContribution>> {
  return runAction(async () => {
    const userId = await requireUserId();
    return goalsService.updateContribution(
      userId,
      contributionIdSchema.parse(id),
      contributionInputSchema.parse(input),
    );
  });
}

export async function deleteContributionAction(id: unknown): Promise<ActionResult<null>> {
  return runAction(async () => {
    const userId = await requireUserId();
    await goalsService.removeContribution(userId, contributionIdSchema.parse(id));
    return null;
  });
}
