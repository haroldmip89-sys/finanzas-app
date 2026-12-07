"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { ActionsMenu, type ResourceAction } from "./actions-menu";

export type { ResourceAction };

type ResourceCardProps = {
  icon: LucideIcon;
  title: string;
  subtitle?: ReactNode;
  /** Prominent value shown on the right, e.g. a balance. */
  value?: ReactNode;
  badge?: ReactNode;
  /** Replaces the colours of the icon tile (e.g. green for an income). */
  iconClassName?: string;
  archived?: boolean;
  actions: ResourceAction[];
  menuLabel: string;
  /** When given, the body of the card is a button that calls it (the menu keeps working). */
  onSelect?: () => void;
  /** Accessible name of that button, e.g. "Ver detalle de Comida del 10 nov 2026". */
  selectLabel?: string;
};

export function ResourceCard({
  icon: Icon,
  title,
  subtitle,
  value,
  badge,
  iconClassName,
  archived,
  actions,
  menuLabel,
  onSelect,
  selectLabel,
}: ResourceCardProps) {
  const body = (
    <>
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-[14px]",
          iconClassName ?? "bg-primary/12 text-primary dark:bg-primary/15",
        )}
      >
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <span className="block min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{title}</span>
        {subtitle && (
          <span className="block truncate text-[13px] text-muted-foreground">{subtitle}</span>
        )}
      </span>
      {value && <span className="shrink-0 text-[17px] font-bold tabular-nums">{value}</span>}
      {badge}
    </>
  );

  return (
    <li
      className={cn(
        // min-w-0: as a grid item the card must be allowed to shrink below its text,
        // otherwise `truncate` never applies and the page overflows on mobile.
        "flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-4 pr-2 text-card-foreground",
        archived && "opacity-60",
      )}
    >
      {onSelect ? (
        <button
          type="button"
          aria-label={selectLabel}
          onClick={onSelect}
          className="-m-1 flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {body}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">{body}</div>
      )}
      {actions.length > 0 && <ActionsMenu actions={actions} label={menuLabel} />}
    </li>
  );
}
