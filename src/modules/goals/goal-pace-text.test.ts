import { describe, expect, it } from "vitest";

import { describePace } from "./goal-pace-text";

import type { GoalItem } from "./types/goal.types";

// formatPen separates "S/" and the amount with a non-breaking space.
const plain = (text: string) => text.replace(/\u00a0/g, " ");

function goal(overrides: Partial<GoalItem> = {}): GoalItem {
  return {
    id: "g1",
    name: "Vacaciones",
    targetCents: 150000,
    targetDate: "2027-06-06",
    note: null,
    status: "active",
    progressCents: 0,
    percent: 0,
    remainingCents: 150000,
    monthNetCents: 0,
    contributionCount: 0,
    fromPiggyCents: 0,
    pace: { kind: "monthly", cents: 25000, months: 6 },
    ...overrides,
  };
}

describe("describePace", () => {
  it("suggests a monthly amount with the target date", () => {
    expect(plain(describePace(goal()))).toBe("Para llegar a tiempo, aporta unos S/ 250.00 al mes (hasta el 6 jun 2027).");
  });

  it("congratulates when the goal is achieved", () => {
    expect(describePace(goal({ pace: { kind: "done" } }))).toBe("¡Meta lograda!");
  });

  it("is calm when the date has passed", () => {
    const text = describePace(goal({ pace: { kind: "overdue" } }));

    expect(text).toBe("Pasó tu fecha objetivo. Puedes moverla o seguir aportando.");
    expect(text).not.toMatch(/atras|tarde|fall/i);
  });

  it("says what was put aside this month when there is no date, without a projection", () => {
    expect(plain(describePace(goal({ pace: { kind: "none" }, targetDate: null, monthNetCents: 12000 })))).toBe(
      "Llevas S/ 120.00 este mes.",
    );
    expect(describePace(goal({ pace: { kind: "none" }, targetDate: null }))).toBe("Sin fecha objetivo");
  });

  it("uses the function that masks the amounts", () => {
    const text = describePace(goal(), () => "S/ ****.**");

    expect(text).toContain("S/ ****.**");
    expect(text).not.toContain("250");
  });
});
