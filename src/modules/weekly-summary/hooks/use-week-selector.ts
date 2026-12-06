"use client";

import { useState } from "react";

import { todayInLima, weekStartOf } from "@/lib/dates";

import { formatWeekRange, shiftWeek } from "../weekly-math";

/** The week shown on the page: it starts on this one and can go back, never forward past it. */
export function useWeekSelector() {
  const currentWeek = weekStartOf(todayInLima());
  const [weekStart, setWeekStart] = useState(currentWeek);

  return {
    weekStart,
    rangeLabel: formatWeekRange(weekStart),
    isCurrentWeek: weekStart === currentWeek,
    previousWeek: () => setWeekStart((w) => shiftWeek(w, -1)),
    nextWeek: () => setWeekStart((w) => (w < currentWeek ? shiftWeek(w, 1) : w)),
    goToThisWeek: () => setWeekStart(currentWeek),
  };
}
