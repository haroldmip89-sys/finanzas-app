"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatMonth } from "@/lib/dates";

type MonthSwitcherProps = {
  month: string;
  isCurrentMonth: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onThisMonth: () => void;
  /** Turn the arrows off at the ends of the months that make sense (default: always on). */
  canGoPrevious?: boolean;
  canGoNext?: boolean;
};

export function MonthSwitcher({
  month,
  isCurrentMonth,
  onPrevious,
  onNext,
  onThisMonth,
  canGoPrevious = true,
  canGoNext = true,
}: MonthSwitcherProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Mes anterior"
        disabled={!canGoPrevious}
        onClick={onPrevious}
      >
        <ChevronLeft />
      </Button>
      <p
        aria-live="polite"
        className="min-w-0 flex-1 truncate text-center text-base font-semibold capitalize sm:flex-none sm:px-4"
      >
        {formatMonth(month)}
      </p>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Mes siguiente"
        disabled={!canGoNext}
        onClick={onNext}
      >
        <ChevronRight />
      </Button>
      {!isCurrentMonth && (
        <Button
          type="button"
          variant="ghost"
          onClick={onThisMonth}
        >
          Este mes
        </Button>
      )}
    </div>
  );
}
