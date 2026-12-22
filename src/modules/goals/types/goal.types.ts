import type { goalContributions, goals } from "@/db/schema";

export type Goal = typeof goals.$inferSelect;
export type GoalStatus = Goal["status"];
export type GoalContribution = typeof goalContributions.$inferSelect;

/** What the goal asks of the user, from its target date (null when it has none). */
export type GoalPace =
  | { kind: "done" }
  | { kind: "none" }
  | { kind: "overdue" }
  | { kind: "monthly"; cents: number; months: number };

/** A goal with its progress, as the list shows it. */
export type GoalItem = {
  id: string;
  name: string;
  targetCents: number;
  targetDate: string | null;
  note: string | null;
  status: GoalStatus;
  /** Contributions minus withdrawals, never below 0. */
  progressCents: number;
  /** 0 to 100, whole number. */
  percent: number;
  remainingCents: number;
  /** Contributions minus withdrawals dated this month. */
  monthNetCents: number;
  contributionCount: number;
  /** Part of the progress that was assigned from the piggy bank (contributions minus withdrawals). */
  fromPiggyCents: number;
  pace: GoalPace;
};

export type GoalsOverview = {
  items: GoalItem[];
  totals: {
    activeCount: number;
    achievedCount: number;
    /** Progress of the goals that are not archived. */
    progressCents: number;
  };
};
