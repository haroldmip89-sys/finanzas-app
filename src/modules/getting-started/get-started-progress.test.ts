import { describe, expect, it } from "vitest";

import { computeProgress } from "./get-started-progress";
import { GUIDE_STEPS, stepsOf } from "./steps";

const NOTHING = { accountsWithBalance: 0, budgetsThisMonth: 0, transactions: 0 };

describe("computeProgress", () => {
  it("starts with nothing done and the accounts as the next step", () => {
    const progress = computeProgress(NOTHING);

    expect(progress).toMatchObject({ doneCount: 0, total: 2, complete: false });
    expect(progress.next?.id).toBe("accounts");
    expect(progress.statuses.accounts).toBe("pending");
    expect(progress.statuses.budgets).toBe("pending");
  });

  it("marks the accounts done when there is one with a balance, and goes on to the budget", () => {
    const progress = computeProgress({ ...NOTHING, accountsWithBalance: 1 });

    expect(progress.statuses.accounts).toBe("done");
    expect(progress.doneCount).toBe(1);
    expect(progress.next?.id).toBe("budgets");
  });

  it("marks the budget done only with a budget in the month", () => {
    const progress = computeProgress({ ...NOTHING, budgetsThisMonth: 2 });

    expect(progress.statuses.budgets).toBe("done");
    expect(progress.next?.id).toBe("accounts");
  });

  it("is complete with the accounts and the budget, whatever else is or is not done", () => {
    const progress = computeProgress({ accountsWithBalance: 3, budgetsThisMonth: 1, transactions: 0 });

    expect(progress).toMatchObject({ doneCount: 2, total: 2, complete: true, next: null });
  });

  it("does not make the categories, the daily record or the optional steps block the progress", () => {
    const progress = computeProgress(NOTHING);

    for (const id of ["categories", "register", "goals", "cards", "adjust"] as const) {
      expect(progress.statuses[id]).toBe("info");
    }
  });

  it("marks the daily record done when there are transactions", () => {
    expect(computeProgress({ ...NOTHING, transactions: 5 }).statuses.register).toBe("done");
  });
});

describe("the steps", () => {
  it("follow the order accounts, categories, budget, daily record and then the optional ones", () => {
    expect(GUIDE_STEPS.map((s) => s.id)).toEqual([
      "accounts",
      "categories",
      "budgets",
      "register",
      "goals",
      "cards",
      "adjust",
    ]);
  });

  it("have three essentials, one daily step and three optional ones", () => {
    expect([stepsOf("essential").length, stepsOf("daily").length, stepsOf("optional").length]).toEqual([3, 1, 3]);
  });

  it("each have a title, a summary, a detail and a screen to go to", () => {
    for (const step of GUIDE_STEPS) {
      expect(step.title).not.toBe("");
      expect(step.summary).not.toBe("");
      expect(step.detail).not.toBe("");
      expect(step.href.startsWith("/")).toBe(true);
    }
  });
});
