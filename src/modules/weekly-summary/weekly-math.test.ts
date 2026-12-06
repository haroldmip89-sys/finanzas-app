import { describe, expect, it } from "vitest";

import {
  formatWeekRange,
  isFutureWeek,
  shiftWeek,
  weekComparisonRanges,
  weekdayLabels,
} from "./weekly-math";

// Thursday 3 Dec 2026 in Lima.
const THURSDAY = new Date("2026-12-03T15:00:00Z");
// Sunday 6 Dec 2026 in Lima.
const SUNDAY = new Date("2026-12-06T15:00:00Z");
// Monday 7 Dec 2026 in Lima.
const MONDAY = new Date("2026-12-07T15:00:00Z");

describe("weekComparisonRanges", () => {
  it("cuts the week in course at today and compares it with the week before up to the same weekday", () => {
    expect(weekComparisonRanges("2026-11-30", THURSDAY)).toEqual({
      current: { from: "2026-11-30", to: "2026-12-03" },
      previous: { from: "2026-11-23", to: "2026-11-26" },
      days: 4,
      isCurrentWeek: true,
    });
  });

  it("covers the whole week on its last day", () => {
    const ranges = weekComparisonRanges("2026-11-30", SUNDAY);

    expect(ranges.days).toBe(7);
    expect(ranges.current.to).toBe("2026-12-06");
    expect(ranges.previous.to).toBe("2026-11-29");
    expect(ranges.isCurrentWeek).toBe(true);
  });

  it("compares a past week whole against the one before", () => {
    expect(weekComparisonRanges("2026-11-30", MONDAY)).toEqual({
      current: { from: "2026-11-30", to: "2026-12-06" },
      previous: { from: "2026-11-23", to: "2026-11-29" },
      days: 7,
      isCurrentWeek: false,
    });
  });

  it("has one day on a Monday", () => {
    const ranges = weekComparisonRanges("2026-12-07", MONDAY);

    expect(ranges).toMatchObject({
      current: { from: "2026-12-07", to: "2026-12-07" },
      previous: { from: "2026-11-30", to: "2026-11-30" },
      days: 1,
    });
  });

  it("works across a year change", () => {
    const ranges = weekComparisonRanges("2026-12-28", new Date("2027-01-02T15:00:00Z"));

    expect(ranges.current).toEqual({ from: "2026-12-28", to: "2027-01-02" });
    expect(ranges.previous).toEqual({ from: "2026-12-21", to: "2026-12-26" });
  });

  it("uses the Lima day, not the UTC one", () => {
    // 04:00 UTC on Monday 7 Dec is still Sunday 6 Dec night in Lima.
    expect(weekComparisonRanges("2026-11-30", new Date("2026-12-07T04:00:00Z")).isCurrentWeek).toBe(true);
  });
});

describe("isFutureWeek", () => {
  it("is true only when the week starts after today", () => {
    expect(isFutureWeek("2026-12-07", SUNDAY)).toBe(true);
    expect(isFutureWeek("2026-12-07", MONDAY)).toBe(false);
    expect(isFutureWeek("2026-11-30", SUNDAY)).toBe(false);
  });
});

describe("formatWeekRange", () => {
  it("writes the days and the month once when the week stays in a month", () => {
    expect(formatWeekRange("2026-12-07")).toBe("7 – 13 dic 2026");
  });

  it("writes both months when the week crosses one", () => {
    expect(formatWeekRange("2026-11-30")).toBe("30 nov – 6 dic 2026");
  });

  it("writes both years when the week crosses the new year", () => {
    expect(formatWeekRange("2026-12-28")).toBe("28 dic 2026 – 3 ene 2027");
  });
});

describe("weekdayLabels and shiftWeek", () => {
  it("lists the weekdays from Monday", () => {
    expect(weekdayLabels(3)).toEqual(["lun", "mar", "mié"]);
    expect(weekdayLabels(7)).toHaveLength(7);
  });

  it("moves by whole weeks", () => {
    expect(shiftWeek("2026-11-30", -1)).toBe("2026-11-23");
    expect(shiftWeek("2026-11-30", 1)).toBe("2026-12-07");
  });
});
