import { ProgressBar } from "@/components/shared/progress-bar";
import { formatPen } from "@/lib/money";
import { DashboardSection } from "@/modules/dashboard/components/dashboard-section";

import { WEEKLY_TEXTS } from "../constants/weekly";
import type { WeeklySummary } from "../types/weekly.types";

/** The categories where the week's money went, with their share. */
export function WeeklyCategories({ categories }: { categories: WeeklySummary["categories"] }) {
  if (categories.length === 0) return null;

  return (
    <DashboardSection title={WEEKLY_TEXTS.categoriesTitle}>
      <ul className="space-y-3">
        {categories.map((category) => {
          const pct = Math.round(category.pct);
          return (
            <li key={category.name} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-medium">{category.name}</span>
                <span className="shrink-0 font-semibold tabular-nums">
                  {formatPen(category.cents)} <span className="text-muted-foreground">· {pct} %</span>
                </span>
              </div>
              <ProgressBar value={category.pct} label={`${category.name}: ${pct} % del gasto de la semana`} />
            </li>
          );
        })}
      </ul>
    </DashboardSection>
  );
}
