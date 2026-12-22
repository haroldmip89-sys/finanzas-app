"use client";

import { ActionsMenu, type ResourceAction } from "@/components/shared/actions-menu";
import { ProgressBar } from "@/components/shared/progress-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { GOALS_TEXTS, SOURCE_TEXTS } from "../constants/goals-texts";
import { describePace } from "../goal-pace-text";
import type { GoalItem } from "../types/goal.types";

type GoalCardProps = {
  goal: GoalItem;
  /** Formats an amount; it masks the figures while the balance is hidden. */
  show: (cents: number) => string;
  onSelect: (goal: GoalItem) => void;
  onContribute: (goal: GoalItem) => void;
  onEdit: (goal: GoalItem) => void;
  onToggleArchived: (goal: GoalItem) => void;
  onDelete: (goal: GoalItem) => void;
};

export function GoalCard({
  goal,
  show,
  onSelect,
  onContribute,
  onEdit,
  onToggleArchived,
  onDelete,
}: GoalCardProps) {
  const archived = goal.status === "archived";
  const achieved = goal.status === "achieved";

  const actions: ResourceAction[] = [
    { label: "Editar", onSelect: () => onEdit(goal) },
    { label: archived ? "Desarchivar" : "Archivar", onSelect: () => onToggleArchived(goal) },
    // A goal with history is archived, never deleted.
    ...(goal.contributionCount === 0
      ? [{ label: "Eliminar", onSelect: () => onDelete(goal), destructive: true }]
      : []),
  ];

  return (
    <li
      className={cn(
        // min-w-0: as a grid item the card must be able to shrink below its text.
        "min-w-0 space-y-3 rounded-2xl border border-border bg-card p-4 text-card-foreground",
        archived && "opacity-60",
      )}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          aria-label={`Ver detalle de ${goal.name}`}
          onClick={() => onSelect(goal)}
          className="-m-1 min-w-0 flex-1 rounded-xl p-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="block truncate text-[17px] font-semibold">{goal.name}</span>
          <span className="block text-[13px] text-muted-foreground">
            {show(goal.progressCents)} de {show(goal.targetCents)} · {goal.percent} %
          </span>
          {goal.fromPiggyCents > 0 && (
            <span className="block text-[13px] text-muted-foreground">
              {SOURCE_TEXTS.fromPiggy}: {show(goal.fromPiggyCents)}
            </span>
          )}
        </button>
        {achieved && <Badge variant="secondary">{GOALS_TEXTS.statusAchieved}</Badge>}
        {archived && <Badge variant="secondary">{GOALS_TEXTS.statusArchived}</Badge>}
        <ActionsMenu actions={actions} label={`Acciones de ${goal.name}`} />
      </div>

      <ProgressBar
        value={goal.percent}
        label={`${goal.name}: ${goal.percent} % de la meta`}
        tone={achieved ? "success" : "default"}
      />

      <p className="text-[13px] text-muted-foreground">{describePace(goal, show)}</p>

      {!archived && (
        <Button variant="outline" className="w-full" onClick={() => onContribute(goal)}>
          {GOALS_TEXTS.contribute}
        </Button>
      )}
    </li>
  );
}
