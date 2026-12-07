import { GUIDE_STEPS, type GuideStep, type GuideStepId } from "./steps";

export type GuideStatus = "done" | "pending" | "info";

export type ProgressInput = {
  /** Active accounts whose balance is not zero. */
  accountsWithBalance: number;
  /** Active categories of the person, the base ones that come with the app included. */
  categories: number;
  /** Budgets of the current month. */
  budgetsThisMonth: number;
  /** Transactions of any date. */
  transactions: number;
};

export type GuideProgress = {
  statuses: Record<GuideStepId, GuideStatus>;
  /** Steps that count for the progress and are done. */
  doneCount: number;
  /** Steps that count for the progress. */
  total: number;
  complete: boolean;
  /** The first step that counts and is not done; null when all are. */
  next: GuideStep | null;
};

/**
 * Where the person is in the guide, worked out from the data they already have:
 * nothing is saved for it. The steps the app needs count (accounts, categories and
 * budget); the others are shown as done when there is data, or as plain information.
 * The categories come ready with the app, so that step is done from the start and
 * the person never has to add one to move on.
 */
export function computeProgress({ accountsWithBalance, categories, budgetsThisMonth, transactions }: ProgressInput): GuideProgress {
  const statuses: Record<GuideStepId, GuideStatus> = {
    accounts: accountsWithBalance > 0 ? "done" : "pending",
    categories: categories > 0 ? "done" : "pending",
    budgets: budgetsThisMonth > 0 ? "done" : "pending",
    register: transactions > 0 ? "done" : "info",
    goals: "info",
    cards: "info",
    adjust: "info",
  };

  const tracked = GUIDE_STEPS.filter((step) => step.tracked);
  const doneCount = tracked.filter((step) => statuses[step.id] === "done").length;
  const next = tracked.find((step) => statuses[step.id] !== "done") ?? null;

  return { statuses, doneCount, total: tracked.length, complete: next === null, next };
}
