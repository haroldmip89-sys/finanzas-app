"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorMessage } from "@/components/shared/error-message";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import { cn } from "@/lib/utils";

import { CLOSING_TEXTS } from "../constants/closings";
import { useClosingsPage } from "../hooks/use-closings-page";
import { ClosingDetailDialog } from "./closing-detail-dialog";

function signedPen(cents: number): string {
  return cents < 0 ? `−${formatPen(-cents)}` : formatPen(cents);
}

/** The balance of every period that was closed, with the totals. */
export function ClosingsPage() {
  const p = useClosingsPage();

  return (
    <div className="space-y-6">
      <PageHeader pose="happy" title={CLOSING_TEXTS.historyTitle} description={CLOSING_TEXTS.historyDescription} />

      {p.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : p.loadError ? (
        <ErrorMessage message={CLOSING_TEXTS.loadError} onRetry={p.reload} />
      ) : p.items.length === 0 ? (
        p.isOff ? (
          <EmptyState title={CLOSING_TEXTS.historyOffTitle} description={CLOSING_TEXTS.historyOffDescription} />
        ) : (
          <EmptyState title={CLOSING_TEXTS.historyEmptyTitle} description={CLOSING_TEXTS.historyEmptyDescription} />
        )
      ) : (
        <>
          <section aria-label={CLOSING_TEXTS.totalsTitle} className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { label: CLOSING_TEXTS.totalPositive, value: formatPen(p.summary.positiveCents) },
              { label: CLOSING_TEXTS.totalReserved, value: formatPen(p.summary.reservedCents) },
              { label: CLOSING_TEXTS.totalUnreserved, value: formatPen(p.summary.unreservedCents) },
              { label: CLOSING_TEXTS.totalDeficit, value: String(p.summary.deficitCount) },
            ].map((tile) => (
              <div key={tile.label} className="min-w-0 rounded-2xl border border-border bg-card p-3 text-card-foreground">
                <p className="text-[13px] text-muted-foreground">{tile.label}</p>
                <p className="text-lg font-bold break-words">{tile.value}</p>
              </div>
            ))}
          </section>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{CLOSING_TEXTS.historyTitle}</caption>
              <thead className="text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">{CLOSING_TEXTS.columnPeriod}</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">{CLOSING_TEXTS.columnBalance}</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">{CLOSING_TEXTS.columnReserved}</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">{CLOSING_TEXTS.columnUnreserved}</th>
                </tr>
              </thead>
              <tbody>
                {p.items.map((item) => (
                  <tr key={item.id} className={cn("border-t border-border", item.revertedAt && "opacity-60")}>
                    <th scope="row" className="px-3 py-1 font-medium">
                      <button
                        type="button"
                        onClick={() => p.openDetail(item.id)}
                        className="min-h-11 rounded-lg text-left outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {formatDate(item.periodFrom)} a {formatDate(item.periodTo)}
                        {item.revertedAt && <span className="ml-2 text-[13px] text-muted-foreground">({CLOSING_TEXTS.reverted})</span>}
                      </button>
                    </th>
                    <td className="px-3 py-1 text-right font-semibold">{signedPen(item.balanceCents)}</td>
                    <td className="px-3 py-1 text-right">{formatPen(item.reservedCents)}</td>
                    <td className="px-3 py-1 text-right">{formatPen(item.unreservedCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ClosingDetailDialog closing={p.detail} canUndo={p.canUndoDetail} onClose={p.closeDetail} />
    </div>
  );
}
