"use client";

import { ActionsMenu } from "@/components/shared/actions-menu";
import { DetailDialog, type DetailRow } from "@/components/shared/detail-dialog";
import { ErrorMessage } from "@/components/shared/error-message";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/dates";

import { GOALS_TEXTS, SOURCE_TEXTS } from "../constants/goals-texts";
import type { GoalContribution, GoalItem } from "../types/goal.types";

type GoalDetailDialogProps = {
  goal: GoalItem | null;
  history: GoalContribution[];
  isLoadingHistory: boolean;
  historyError?: string;
  /** Formats an amount; it masks the figures while the balance is hidden. */
  show: (cents: number) => string;
  onClose: () => void;
  onContribute: (goal: GoalItem) => void;
  onEdit: (goal: GoalItem) => void;
  onToggleArchived: (goal: GoalItem) => void;
  onDelete: (goal: GoalItem) => void;
  onEditContribution: (goal: GoalItem, contribution: GoalContribution) => void;
  onDeleteContribution: (contribution: GoalContribution) => void;
};

function statusLabel(goal: GoalItem): string {
  if (goal.status === "achieved") return GOALS_TEXTS.statusAchieved;
  if (goal.status === "archived") return GOALS_TEXTS.statusArchived;
  return "En curso";
}

/** One goal in detail: its figures, the history of contributions and the actions. */
export function GoalDetailDialog({
  goal,
  history,
  isLoadingHistory,
  historyError,
  show,
  onClose,
  onContribute,
  onEdit,
  onToggleArchived,
  onDelete,
  onEditContribution,
  onDeleteContribution,
}: GoalDetailDialogProps) {
  if (!goal) return null;

  const archived = goal.status === "archived";
  const rows: DetailRow[] = [
    { label: "Estado", value: statusLabel(goal) },
    { label: "Objetivo", value: show(goal.targetCents) },
    { label: "Llevas", value: `${show(goal.progressCents)} · ${goal.percent} %` },
    { label: "Te falta", value: show(goal.remainingCents) },
    ...(goal.fromPiggyCents > 0 ? [{ label: SOURCE_TEXTS.fromPiggy, value: show(goal.fromPiggyCents) }] : []),
    ...(goal.targetDate ? [{ label: "Fecha objetivo", value: formatDate(goal.targetDate) }] : []),
  ];

  return (
    <DetailDialog
      open
      onClose={onClose}
      title={goal.name}
      description="Detalle de la meta y su historial."
      rows={rows}
      note={goal.note}
      noteLabel="Nota"
      actions={
        <>
          {!archived && <Button onClick={() => onContribute(goal)}>{GOALS_TEXTS.contribute}</Button>}
          <Button variant="outline" onClick={() => onEdit(goal)}>
            Editar
          </Button>
          <Button variant="outline" onClick={() => onToggleArchived(goal)}>
            {archived ? "Desarchivar" : "Archivar"}
          </Button>
          {goal.contributionCount === 0 && (
            <Button variant="destructive" onClick={() => onDelete(goal)}>
              Eliminar
            </Button>
          )}
        </>
      }
    >
      <section aria-label={GOALS_TEXTS.historyTitle} className="space-y-2">
        <h3 className="text-[15px] font-semibold">{GOALS_TEXTS.historyTitle}</h3>
        {isLoadingHistory ? (
          <Skeleton className="h-12 rounded-xl" />
        ) : historyError ? (
          <ErrorMessage message={historyError} />
        ) : history.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">{GOALS_TEXTS.historyEmpty}</p>
        ) : (
          <ul className="divide-y divide-border rounded-2xl border border-border pl-4 pr-1">
            {history.map((item) => {
              const withdrawal = item.amountCents < 0;
              const label = withdrawal ? GOALS_TEXTS.withdrawalLabel : GOALS_TEXTS.contributionLabel;
              return (
                <li key={item.id} className="flex min-h-12 items-center gap-2 py-1 text-sm">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{item.note ?? label}</span>
                    <span className="block text-[13px] text-muted-foreground">
                      {formatDate(item.date)} · {label}
                      {item.fromPiggy ? ` · ${SOURCE_TEXTS.badge}` : ""}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {withdrawal ? "−" : "+"}
                    {show(Math.abs(item.amountCents))}
                  </span>
                  <ActionsMenu
                    label={`Acciones del ${label.toLowerCase()} del ${formatDate(item.date)}`}
                    actions={[
                      { label: "Editar", onSelect: () => onEditContribution(goal, item) },
                      { label: "Eliminar", onSelect: () => onDeleteContribution(item), destructive: true },
                    ]}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </DetailDialog>
  );
}
