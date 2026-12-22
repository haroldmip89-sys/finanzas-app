"use client";

import { Controller } from "react-hook-form";

import { ErrorMessage } from "@/components/shared/error-message";
import { FormField } from "@/components/shared/form-field";
import { MoneyInput } from "@/components/shared/money-input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPen } from "@/lib/money";

import { GOAL_NOTE_MAX } from "../constants/goals";
import { CONTRIBUTION_FORM_TEXTS, SOURCE_TEXTS } from "../constants/goals-texts";
import { useContributionForm } from "../hooks/use-contribution-form";
import type { GoalContribution, GoalItem } from "../types/goal.types";
import { SAVING_LABEL } from "@/lib/ui-texts";

type ContributionFormProps = {
  goal: GoalItem;
  contribution?: GoalContribution;
  onClose: () => void;
};

function ContributionForm({ goal, contribution, onClose }: ContributionFormProps) {
  const c = useContributionForm({ goal, contribution, onSuccess: onClose });
  const { errors } = c.form.formState;
  const kind = c.kind;

  return (
    <form onSubmit={c.onSubmit} noValidate className="space-y-4">
      <DialogHeader>
        <DialogTitle pose="celebrating">
          {c.isEditing ? CONTRIBUTION_FORM_TEXTS.editTitle : CONTRIBUTION_FORM_TEXTS.addTitle}
        </DialogTitle>
        <DialogDescription>
          {goal.name}. {CONTRIBUTION_FORM_TEXTS.description}
        </DialogDescription>
      </DialogHeader>

      <Tabs
        value={kind}
        onValueChange={(v) => c.form.setValue("kind", v as "add" | "withdraw", { shouldDirty: true })}
      >
        <TabsList className="w-full">
          <TabsTrigger value="add" className="flex-1">
            {CONTRIBUTION_FORM_TEXTS.addTab}
          </TabsTrigger>
          <TabsTrigger value="withdraw" className="flex-1">
            {CONTRIBUTION_FORM_TEXTS.withdrawTab}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {c.canChoose && (
        <FormField
          label={SOURCE_TEXTS.label}
          htmlFor="contribution-source"
          hint={`${kind === "withdraw" ? SOURCE_TEXTS.heldHint : SOURCE_TEXTS.freeHint}: ${formatPen(kind === "withdraw" ? c.heldCents : c.freeCents)}`}
        >
          <Tabs value={c.fromPiggy ? "piggy" : "manual"} onValueChange={(v) => c.chooseSource(v === "piggy")}>
            <TabsList className="w-full" aria-label={SOURCE_TEXTS.label}>
              <TabsTrigger value="piggy" className="flex-1">
                {kind === "withdraw" ? SOURCE_TEXTS.fromPiggyWithdraw : SOURCE_TEXTS.fromPiggyAdd}
              </TabsTrigger>
              <TabsTrigger value="manual" className="flex-1">
                {kind === "withdraw" ? SOURCE_TEXTS.manualWithdraw : SOURCE_TEXTS.manualAdd}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </FormField>
      )}
      {c.keepsSource && <p className="text-[13px] text-muted-foreground">{SOURCE_TEXTS.fixedNote}</p>}

      <FormField label={CONTRIBUTION_FORM_TEXTS.amountLabel} htmlFor="contribution-amount" error={errors.amount?.message}>
        <Controller
          control={c.form.control}
          name="amount"
          render={({ field }) => (
            <MoneyInput
              id="contribution-amount"
              ref={field.ref}
              autoFocus
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={Boolean(errors.amount)}
            />
          )}
        />
      </FormField>

      <FormField label={CONTRIBUTION_FORM_TEXTS.dateLabel} htmlFor="contribution-date" error={errors.date?.message}>
        <Input
          id="contribution-date"
          type="date"
          max={c.today}
          aria-invalid={Boolean(errors.date)}
          {...c.form.register("date")}
        />
      </FormField>

      <FormField label={CONTRIBUTION_FORM_TEXTS.noteLabel} htmlFor="contribution-note" error={errors.note?.message}>
        <Input
          id="contribution-note"
          autoComplete="off"
          maxLength={GOAL_NOTE_MAX}
          aria-invalid={Boolean(errors.note)}
          {...c.form.register("note")}
        />
      </FormField>

      {c.submitError && <ErrorMessage message={c.submitError} />}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={c.isPending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={c.isPending}>
          {c.isPending ? SAVING_LABEL : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  );
}

type ContributionFormDialogProps = ContributionFormProps & { open: boolean };

export function ContributionFormDialog({ open, ...form }: ContributionFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && form.onClose()}>
      <DialogContent sheet>
        {/* Mounted only while open, so the form always starts from fresh defaults. */}
        <ContributionForm {...form} />
      </DialogContent>
    </Dialog>
  );
}
