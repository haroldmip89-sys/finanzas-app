import { formatPen } from "@/lib/money";
import { niceMax } from "@/modules/dashboard/dashboard-math";

import { weekdayLabels } from "../weekly-math";

type WeeklyDaysChartProps = {
  /** Spending per day from Monday. */
  current: number[];
  /** Spending of the week before, same weekdays. */
  previous: number[];
  description: string;
};

const W = 320;
const H = 150;
const LEFT = 8;
const RIGHT = 8;
const TOP = 12;
const BOTTOM = 22;

/** Spending of each day of the week (solid) next to the same weekday of the week before (muted). */
export function WeeklyDaysChart({ current, previous, description }: WeeklyDaysChartProps) {
  const days = current.length;
  const max = niceMax(Math.max(...current, ...previous, 0));
  const plotW = W - LEFT - RIGHT;
  const plotH = H - TOP - BOTTOM;
  const group = plotW / days;
  const bar = Math.min(group * 0.34, 22);
  const labels = weekdayLabels(days);
  const y = (cents: number) => TOP + (1 - cents / max) * plotH;
  const height = (cents: number) => Math.max(cents > 0 ? 2 : 0, (cents / max) * plotH);

  return (
    <svg role="img" aria-label={description} viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
      {[0, 0.5, 1].map((t) => (
        <line
          key={t}
          aria-hidden="true"
          x1={LEFT}
          x2={W - RIGHT}
          y1={TOP + t * plotH}
          y2={TOP + t * plotH}
          className="stroke-border"
          strokeWidth={1}
        />
      ))}
      <text x={LEFT} y={TOP - 3} className="fill-muted-foreground text-[9px]" aria-hidden="true">
        {formatPen(max)}
      </text>

      <g aria-hidden="true">
        {current.map((cents, i) => {
          const center = LEFT + group * i + group / 2;
          return (
            <g key={labels[i]}>
              <rect
                x={center - bar - 1}
                y={y(previous[i])}
                width={bar}
                height={height(previous[i])}
                rx={3}
                className="fill-muted-foreground/40"
              />
              <rect
                x={center + 1}
                y={y(cents)}
                width={bar}
                height={height(cents)}
                rx={3}
                className="fill-chart-1"
              />
              <text
                x={center}
                y={H - 6}
                textAnchor="middle"
                className="fill-muted-foreground text-[9px]"
              >
                {labels[i]}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
