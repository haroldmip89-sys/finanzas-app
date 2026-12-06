import { describe, expect, it } from "vitest";

import { isAchieved, paceOf, percentOf, progressOf, remainingOf } from "./goals-math";

describe("progress", () => {
  it("never goes below 0", () => {
    expect(progressOf(-500)).toBe(0);
    expect(progressOf(1200)).toBe(1200);
  });

  it("is a whole percent that stops at 100", () => {
    expect(percentOf(0, 100000)).toBe(0);
    expect(percentOf(33333, 100000)).toBe(33);
    expect(percentOf(100000, 100000)).toBe(100);
    expect(percentOf(250000, 100000)).toBe(100);
    expect(percentOf(-100, 100000)).toBe(0);
  });

  it("states what is left, never negative", () => {
    expect(remainingOf(40000, 100000)).toBe(60000);
    expect(remainingOf(150000, 100000)).toBe(0);
    expect(remainingOf(-5, 100000)).toBe(100000);
  });

  it("is achieved at the target or above", () => {
    expect(isAchieved(99999, 100000)).toBe(false);
    expect(isAchieved(100000, 100000)).toBe(true);
    expect(isAchieved(120000, 100000)).toBe(true);
  });
});

describe("paceOf", () => {
  const TODAY = "2026-12-06";

  it("is done when nothing is left", () => {
    expect(paceOf(100000, 100000, "2027-06-06", TODAY)).toEqual({ kind: "done" });
  });

  it("has no pace without a target date", () => {
    expect(paceOf(0, 100000, null, TODAY)).toEqual({ kind: "none" });
  });

  it("splits what is left over the months to the date", () => {
    // 6 Dec to 6 Jun is 182 days = 6 months.
    expect(paceOf(0, 150000, "2027-06-06", TODAY)).toEqual({ kind: "monthly", cents: 25000, months: 6 });
  });

  it("rounds the monthly amount up so the goal is reached on time", () => {
    expect(paceOf(0, 100000, "2027-03-06", TODAY)).toEqual({ kind: "monthly", cents: 33334, months: 3 });
  });

  it("counts at least one month when the date is close or today", () => {
    expect(paceOf(0, 50000, TODAY, TODAY)).toEqual({ kind: "monthly", cents: 50000, months: 1 });
    expect(paceOf(0, 50000, "2026-12-20", TODAY)).toEqual({ kind: "monthly", cents: 50000, months: 1 });
  });

  it("is overdue when the date has passed", () => {
    expect(paceOf(20000, 100000, "2026-12-05", TODAY)).toEqual({ kind: "overdue" });
  });

  it("uses what is already saved", () => {
    expect(paceOf(60000, 120000, "2027-03-06", TODAY)).toEqual({ kind: "monthly", cents: 20000, months: 3 });
  });
});
