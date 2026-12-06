import { daysBetween } from "@/lib/dates";

import type { GoalPace } from "./types/goal.types";

const DAYS_PER_MONTH = 30.4375;

/** Contributions minus withdrawals; the progress never shows below 0. */
export function progressOf(netCents: number): number {
  return Math.max(0, netCents);
}

/** Whole percent of the target, 0 to 100 (the bar never goes past full). */
export function percentOf(progressCents: number, targetCents: number): number {
  if (targetCents <= 0) return 0;
  return Math.min(100, Math.floor((progressOf(progressCents) * 100) / targetCents));
}

export function remainingOf(progressCents: number, targetCents: number): number {
  return Math.max(0, targetCents - progressOf(progressCents));
}

/** A goal is achieved once the progress reaches the target. */
export function isAchieved(progressCents: number, targetCents: number): boolean {
  return progressOf(progressCents) >= targetCents;
}

/**
 * What to put aside each month to reach the goal on time. Only with a target
 * date: without one the income may vary and a projection would mislead.
 */
export function paceOf(
  progressCents: number,
  targetCents: number,
  targetDate: string | null,
  today: string,
): GoalPace {
  const remaining = remainingOf(progressCents, targetCents);
  if (remaining === 0) return { kind: "done" };
  if (targetDate === null) return { kind: "none" };

  const days = daysBetween(today, targetDate);
  if (days < 0) return { kind: "overdue" };

  const months = Math.max(1, Math.ceil(days / DAYS_PER_MONTH));
  return { kind: "monthly", cents: Math.ceil(remaining / months), months };
}
