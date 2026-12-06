import type { SpendShare } from "@/modules/dashboard/dashboard-math";

export type WeeklyAvoided = {
  /** Purchases decided against for good: the only ones that add up. */
  count: number;
  cents: number;
  /** Purchases put off: they may still end in a purchase. */
  postponedCount: number;
  postponedCents: number;
};

export type WeeklySummary = {
  /** Monday of the week shown. */
  weekStart: string;
  /** Sunday of the week shown. */
  weekEnd: string;
  isCurrentWeek: boolean;
  /** Days compared: 1 to 7 (up to today in the current week, 7 in a past one). */
  days: number;
  /** Spending per day from Monday, one value per day compared. */
  currentDaily: number[];
  /** Spending per day of the week before, up to the same weekday. */
  previousDaily: number[];
  currentCents: number;
  previousCents: number;
  /** Current minus previous; negative when spending less. */
  diffCents: number;
  /** Variation in whole percent; null when the previous period has no spending. */
  pct: number | null;
  incomeCents: number;
  /** Income minus spending of the week. */
  netCents: number;
  /** Categories with most spending (top 3 plus "Otras"). */
  categories: SpendShare[];
  avoided: WeeklyAvoided;
};
