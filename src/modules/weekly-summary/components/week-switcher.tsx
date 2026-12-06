"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import { WEEKLY_TEXTS } from "../constants/weekly";

type WeekSwitcherProps = {
  rangeLabel: string;
  isCurrentWeek: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onThisWeek: () => void;
};

/** Moves between weeks; "next" is off on the current one because there is no future to show. */
export function WeekSwitcher({ rangeLabel, isCurrentWeek, onPrevious, onNext, onThisWeek }: WeekSwitcherProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={WEEKLY_TEXTS.previousWeekButton}
        onClick={onPrevious}
      >
        <ChevronLeft />
      </Button>
      <p aria-live="polite" className="min-w-0 flex-1 truncate text-center text-base font-semibold sm:flex-none sm:px-4">
        {rangeLabel}
      </p>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={WEEKLY_TEXTS.nextWeekButton}
        disabled={isCurrentWeek}
        onClick={onNext}
      >
        <ChevronRight />
      </Button>
      {!isCurrentWeek && (
        <Button type="button" variant="ghost" onClick={onThisWeek}>
          {WEEKLY_TEXTS.thisWeekButton}
        </Button>
      )}
    </div>
  );
}
