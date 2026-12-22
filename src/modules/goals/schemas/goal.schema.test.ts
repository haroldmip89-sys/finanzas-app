import { describe, expect, it } from "vitest";

import {
  contributionFormSchema,
  contributionInputSchema,
  goalFormSchema,
  goalInputSchema,
  toContributionInput,
  toGoalInput,
} from "./goal.schema";

describe("goalInputSchema", () => {
  it("needs only a name and a target", () => {
    expect(goalInputSchema.parse({ name: " Vacaciones ", targetCents: 150000 })).toEqual({
      name: "Vacaciones",
      targetCents: 150000,
      targetDate: null,
      note: null,
    });
  });

  it("rejects an empty or long name, a target of 0 and a bad date or note", () => {
    expect(goalInputSchema.safeParse({ name: "  ", targetCents: 100 }).success).toBe(false);
    expect(goalInputSchema.safeParse({ name: "x".repeat(61), targetCents: 100 }).success).toBe(false);
    expect(goalInputSchema.safeParse({ name: "a", targetCents: 0 }).success).toBe(false);
    expect(goalInputSchema.safeParse({ name: "a", targetCents: 1.5 }).success).toBe(false);
    expect(goalInputSchema.safeParse({ name: "a", targetCents: 100, targetDate: "2026-02-30" }).success).toBe(false);
    expect(goalInputSchema.safeParse({ name: "a", targetCents: 100, note: "n".repeat(121) }).success).toBe(false);
  });
});

describe("contributionInputSchema", () => {
  it("accepts a contribution and a withdrawal", () => {
    expect(contributionInputSchema.parse({ amountCents: 5000, date: "2026-12-05" }).amountCents).toBe(5000);
    expect(contributionInputSchema.parse({ amountCents: -5000, date: "2026-12-05" }).amountCents).toBe(-5000);
  });

  it("rejects 0, decimals and a bad date", () => {
    expect(contributionInputSchema.safeParse({ amountCents: 0, date: "2026-12-05" }).success).toBe(false);
    expect(contributionInputSchema.safeParse({ amountCents: 1.5, date: "2026-12-05" }).success).toBe(false);
    expect(contributionInputSchema.safeParse({ amountCents: 100, date: "hoy" }).success).toBe(false);
  });
});

describe("forms", () => {
  it("converts the goal form to the server contract", () => {
    const values = goalFormSchema.parse({ name: "Fondo", target: "1500.50", targetDate: "", note: "" });

    expect(toGoalInput(values)).toEqual({ name: "Fondo", targetCents: 150050, targetDate: null, note: null });
  });

  it("rejects a goal form without a name or with a target of 0", () => {
    expect(goalFormSchema.safeParse({ name: "", target: "10", targetDate: "", note: "" }).success).toBe(false);
    expect(goalFormSchema.safeParse({ name: "a", target: "0", targetDate: "", note: "" }).success).toBe(false);
  });

  it("makes a withdrawal negative", () => {
    const add = contributionFormSchema.parse({ kind: "add", amount: "150", date: "2026-12-05", note: "" });
    const withdraw = contributionFormSchema.parse({ kind: "withdraw", amount: "150", date: "2026-12-05", note: "Taxi" });

    expect(toContributionInput(add).amountCents).toBe(15000);
    expect(toContributionInput(withdraw)).toEqual({ amountCents: -15000, fromPiggy: false, date: "2026-12-05", note: "Taxi" });
  });
});
