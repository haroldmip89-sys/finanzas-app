"use client";

import { Plus, Target } from "lucide-react";

import { BalanceVisibilityToggle } from "@/components/shared/balance-visibility-toggle";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorMessage } from "@/components/shared/error-message";
import { PageHeader } from "@/components/shared/page-header";
import { SummaryTile } from "@/components/shared/summary-tile";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useBalanceVisibility } from "@/hooks/use-balance-visibility";
import { MASKED_AMOUNT } from "@/lib/balance-privacy";
import { formatPen } from "@/lib/money";

import { GOALS_DISCLAIMER } from "../constants/goals";
import { GOAL_CONFIRM_TEXTS, GOALS_TEXTS } from "../constants/goals-texts";
import { useGoalsManager } from "../hooks/use-goals-manager";
import { ContributionFormDialog } from "./contribution-form-dialog";
import { GoalCard } from "./goal-card";
import { GoalDetailDialog } from "./goal-detail-dialog";
import { GoalFormDialog } from "./goal-form-dialog";

export function GoalsPage() {
  const m = useGoalsManager();
  const { hidden, toggle } = useBalanceVisibility();
  const show = (cents: number) => (hidden ? MASKED_AMOUNT : formatPen(cents));

  const createButton = (
    <Button onClick={m.openCreate} className="fx-shine w-full sm:w-auto">
      <Plus data-icon="inline-start" />
      {GOALS_TEXTS.newGoal}
    </Button>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={GOALS_TEXTS.title}
        description={`${GOALS_TEXTS.description} ${GOALS_DISCLAIMER}`}
        action={createButton}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Switch
            id="show-archived-goals"
            checked={m.showArchived}
            onCheckedChange={m.setShowArchived}
          />
          <Label htmlFor="show-archived-goals">{GOALS_TEXTS.showArchived}</Label>
        </div>
        <BalanceVisibilityToggle hidden={hidden} onToggle={toggle} className="-my-2" />
      </div>

      {m.archiveError && <ErrorMessage message={m.archiveError} />}

      {m.isLoading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[132px] rounded-2xl" />
          ))}
        </div>
      ) : m.loadError ? (
        <ErrorMessage message={m.loadError} onRetry={m.reload} />
      ) : !m.hasGoals ? (
        <EmptyState
          icon={Target}
          title={GOALS_TEXTS.emptyTitle}
          description={GOALS_TEXTS.emptyDescription}
          action={createButton}
        />
      ) : (
        <div className="space-y-6">
          <section aria-label="Resumen de metas" className="grid gap-3 sm:grid-cols-2">
            <SummaryTile
              label={GOALS_TEXTS.activeGoals}
              value={String(m.totals.activeCount)}
              note={`${GOALS_TEXTS.achievedNote}: ${m.totals.achievedCount}`}
            />
            <SummaryTile label={GOALS_TEXTS.totalSaved} value={show(m.totals.progressCents)} />
          </section>

          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {m.items.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                show={show}
                onSelect={m.openDetail}
                onContribute={m.openContribute}
                onEdit={m.openEdit}
                onToggleArchived={m.toggleArchived}
                onDelete={m.askDeleteGoal}
              />
            ))}
          </ul>
        </div>
      )}

      <GoalDetailDialog
        goal={m.detail}
        history={m.history}
        isLoadingHistory={m.isLoadingHistory}
        historyError={m.historyError}
        show={show}
        onClose={m.closeDetail}
        onContribute={m.openContribute}
        onEdit={m.openEdit}
        onToggleArchived={m.toggleArchived}
        onDelete={m.askDeleteGoal}
        onEditContribution={m.openEditContribution}
        onDeleteContribution={m.askDeleteContribution}
      />

      <GoalFormDialog
        open={m.goalForm.mode !== "closed"}
        goal={m.goalForm.mode === "edit" ? m.goalForm.goal : undefined}
        onClose={m.closeGoalForm}
      />

      {m.contributionForm.mode !== "closed" && (
        <ContributionFormDialog
          open
          goal={m.contributionForm.goal}
          contribution={m.contributionForm.mode === "edit" ? m.contributionForm.contribution : undefined}
          onClose={m.closeContributionForm}
        />
      )}

      <ConfirmDialog
        open={m.goalToDelete !== null}
        onOpenChange={(open) => !open && m.cancelDeleteGoal()}
        title={GOAL_CONFIRM_TEXTS.deleteGoalTitle}
        description={`Se eliminará "${m.goalToDelete?.name ?? ""}". Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        pending={m.isDeletingGoal}
        error={m.deleteGoalError}
        onConfirm={m.confirmDeleteGoal}
      />

      <ConfirmDialog
        open={m.contributionToDelete !== null}
        onOpenChange={(open) => !open && m.cancelDeleteContribution()}
        title={GOAL_CONFIRM_TEXTS.deleteContributionTitle}
        description="Se quitará este movimiento del historial de la meta. Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        pending={m.isDeletingContribution}
        error={m.deleteContributionError}
        onConfirm={m.confirmDeleteContribution}
      />
    </div>
  );
}
