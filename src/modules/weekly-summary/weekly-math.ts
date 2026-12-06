import { addDays, daysBetween, formatDate, todayInLima, weekStartOf } from "@/lib/dates";

export type DateRange = { from: string; to: string };

/**
 * The span shown for a week and the one it is compared with. The week in
 * course is cut at today and compared with the week before up to the same
 * weekday; a past week is compared whole against the week before.
 */
export function weekComparisonRanges(
  weekStart: string,
  now: Date = new Date(),
): { current: DateRange; previous: DateRange; days: number; isCurrentWeek: boolean } {
  const today = todayInLima(now);
  const weekEnd = addDays(weekStart, 6);
  const currentTo = today < weekEnd ? today : weekEnd;
  const days = daysBetween(weekStart, currentTo) + 1;
  const previousFrom = addDays(weekStart, -7);

  return {
    current: { from: weekStart, to: currentTo },
    previous: { from: previousFrom, to: addDays(previousFrom, days - 1) },
    days,
    isCurrentWeek: weekStartOf(today) === weekStart,
  };
}

/** True when the week starts after today: there is nothing to show yet. */
export function isFutureWeek(weekStart: string, now: Date = new Date()): boolean {
  return weekStart > todayInLima(now);
}

/** "1 – 7 dic 2026", or "30 nov – 6 dic 2026" when the week crosses a month. */
export function formatWeekRange(weekStart: string): string {
  const from = formatDate(weekStart).split(" ");
  const to = formatDate(addDays(weekStart, 6)).split(" ");
  if (from[2] !== to[2]) return `${from.join(" ")} – ${to.join(" ")}`;
  if (from[1] !== to[1]) return `${from[0]} ${from[1]} – ${to.join(" ")}`;
  return `${from[0]} – ${to.join(" ")}`;
}

const WEEKDAYS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"] as const;

/** Short Spanish names of the first `days` weekdays of a week, from Monday. */
export function weekdayLabels(days: number): string[] {
  return WEEKDAYS.slice(0, days);
}

/** The Monday of the week before / after the one given. */
export function shiftWeek(weekStart: string, weeks: number): string {
  return addDays(weekStart, weeks * 7);
}
