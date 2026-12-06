import { ShieldCheck } from "lucide-react";

import { formatPen } from "@/lib/money";
import { DashboardSection } from "@/modules/dashboard/components/dashboard-section";

import { WEEKLY_TEXTS } from "../constants/weekly";
import type { WeeklyAvoided as WeeklyAvoidedData } from "../types/weekly.types";

function countLabel(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** Purchases avoided this week; the postponed ones are kept apart because they may still happen. */
export function WeeklyAvoided({ avoided }: { avoided: WeeklyAvoidedData }) {
  if (avoided.count === 0 && avoided.postponedCount === 0) return null;

  return (
    <DashboardSection title={WEEKLY_TEXTS.avoidedTitle}>
      <div className="flex items-start gap-3.5 rounded-2xl bg-success/12 p-4 dark:bg-success/15">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-card text-success">
          <ShieldCheck aria-hidden="true" className="size-[22px]" />
        </span>
        <div className="min-w-0 space-y-1">
          <p className="text-[15px] font-bold">
            {countLabel(avoided.count, "compra evitada", "compras evitadas")} · {formatPen(avoided.cents)}
          </p>
          {avoided.postponedCount > 0 && (
            <p className="text-[13px]">
              {countLabel(avoided.postponedCount, "pospuesta", "pospuestas")} · {formatPen(avoided.postponedCents)}{" "}
              (aún pueden terminar en compra)
            </p>
          )}
          <p className="text-[13px] text-muted-foreground">{WEEKLY_TEXTS.avoidedNote}</p>
        </div>
      </div>
    </DashboardSection>
  );
}
