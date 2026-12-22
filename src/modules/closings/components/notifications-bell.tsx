"use client";

import { Bell, X } from "lucide-react";
import Link from "next/link";

import { Mascot } from "@/components/shared/mascot";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDate } from "@/lib/dates";
import { formatPen } from "@/lib/money";
import { cn } from "@/lib/utils";

import { BELL_TEXTS } from "../constants/closings";
import { useNotificationsBell } from "../hooks/use-notifications-bell";
import { ClosingDetailDialog } from "./closing-detail-dialog";

/**
 * The bell: the notices of the period closings. Taking a notice off only hides it here;
 * the closing stays in the history. It takes the place of the theme button and is always there:
 * while the history of closings is off, it invites to turn it on.
 */
export function NotificationsBell() {
  const b = useNotificationsBell();
  return (
    <>
      <Popover>
        <PopoverTrigger
          aria-label={b.hasUnseen ? `${BELL_TEXTS.label}: ${BELL_TEXTS.unread}` : BELL_TEXTS.label}
          className="relative inline-flex size-11 items-center justify-center rounded-full border border-border bg-background text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Bell aria-hidden="true" className="size-5" />
          {b.hasUnseen && <span aria-hidden="true" className="absolute top-2 right-2.5 size-2.5 rounded-full bg-primary ring-2 ring-background" />}
        </PopoverTrigger>
        <PopoverContent side="bottom" align="end" className="w-80 max-w-[calc(100vw-2rem)] space-y-3 p-3">
          <p className="text-[15px] font-semibold">{BELL_TEXTS.title}</p>

          {!b.isOn ? (
            <div className="flex items-center gap-3 rounded-2xl bg-muted p-3">
              <Mascot pose="sleeping" size={48} />
              <div className="min-w-0 space-y-1">
                <p className="text-sm text-muted-foreground">{BELL_TEXTS.off}</p>
                <Link href="/piggy" className="text-sm font-semibold text-primary underline-offset-2 hover:underline">
                  {BELL_TEXTS.offLink}
                </Link>
              </div>
            </div>
          ) : b.items.length === 0 ? (
            <div className="flex items-center gap-3 rounded-2xl bg-muted p-3">
              <Mascot pose="sleeping" size={48} />
              <p className="text-sm text-muted-foreground">{BELL_TEXTS.empty}</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {b.items.map((item) => (
                <li key={item.id} className="flex items-center gap-1 rounded-2xl border border-border bg-card">
                  <button
                    type="button"
                    onClick={() => b.open(item)}
                    className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-2xl p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.seenAt === null && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-primary" />}
                    <span className="min-w-0">
                      <span className={cn("block truncate text-[13px]", item.seenAt === null ? "font-semibold" : "font-medium")}>
                        {BELL_TEXTS.noticeTitle(formatDate(item.periodTo))}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        Balance {item.balanceCents < 0 ? `−${formatPen(-item.balanceCents)}` : formatPen(item.balanceCents)}
                        {item.reservedCents > 0 ? ` · Reservaste ${formatPen(item.reservedCents)}` : ""}
                      </span>
                    </span>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`${BELL_TEXTS.dismiss}: ${BELL_TEXTS.noticeTitle(formatDate(item.periodTo))}`}
                    onClick={() => b.dismiss(item.id)}
                  >
                    <X aria-hidden="true" className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          {b.isOn && (
            <>
              <p className="text-xs text-muted-foreground">{BELL_TEXTS.dismissNote}</p>
              <div className="flex items-center justify-between gap-2">
                <Link href="/closings" className="text-sm font-semibold text-primary underline-offset-2 hover:underline">
                  {BELL_TEXTS.history}
                </Link>
                {b.items.length > 0 && (
                  <Button type="button" variant="ghost" size="sm" onClick={b.dismissAll}>
                    {BELL_TEXTS.dismissAll}
                  </Button>
                )}
              </div>
            </>
          )}
        </PopoverContent>
      </Popover>
      <ClosingDetailDialog closing={b.detail} canUndo={b.canUndoDetail} onClose={b.closeDetail} />
    </>
  );
}
