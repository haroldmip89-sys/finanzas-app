import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";

import { GOALS_TEXTS } from "./constants/goals-texts";
import type { GoalItem } from "./types/goal.types";

/** Formats an amount; the page passes a masking function while the balance is hidden. */
type Show = (cents: number) => string;

const defaultShow: Show = (cents) => formatPen(cents);

/** One calm sentence about the pace of a goal. No alarms, never blames. */
export function describePace(goal: GoalItem, show: Show = defaultShow): string {
  switch (goal.pace.kind) {
    case "done":
      return GOALS_TEXTS.achievedMessage;
    case "overdue":
      return GOALS_TEXTS.overdueMessage;
    case "monthly":
      return `Para llegar a tiempo, aporta unos ${show(goal.pace.cents)} al mes (hasta el ${formatDate(goal.targetDate ?? "")}).`;
    case "none":
      return goal.monthNetCents > 0
        ? `Llevas ${show(goal.monthNetCents)} este mes.`
        : GOALS_TEXTS.noDate;
  }
}
