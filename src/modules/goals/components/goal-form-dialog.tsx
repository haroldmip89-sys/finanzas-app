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

import { GOAL_FORM_TEXTS } from "../constants/goals-texts";
import { GOAL_NAME_MAX, GOAL_NOTE_MAX } from "../constants/goals";
import { useGoalForm } from "../hooks/use-goal-form";
import type { GoalItem } from "../types/goal.types";
import { SAVING_LABEL } from "@/lib/ui-texts";

type GoalFormProps = { goal?: GoalItem; onClose: () => void };

function GoalForm({ goal, onClose }: GoalFormProps) {
  const g = useGoalForm({ goal, onSuccess: onClose });
  const { errors } = g.form.formState;

  return (
    <form onSubmit={g.onSubmit} noValidate className="space-y-4">
      <DialogHeader>
        <DialogTitle pose="celebrating">{g.isEditing ? GOAL_FORM_TEXTS.editTitle : GOAL_FORM_TEXTS.createTitle}</DialogTitle>
        <DialogDescription>{GOAL_FORM_TEXTS.description}</DialogDescription>
      </DialogHeader>

      <FormField label={GOAL_FORM_TEXTS.nameLabel} htmlFor="goal-name" error={errors.name?.message}>
        <Input
          id="goal-name"
          autoComplete="off"
          autoFocus
          maxLength={GOAL_NAME_MAX}
          aria-invalid={Boolean(errors.name)}
          {...g.form.register("name")}
        />
      </FormField>

      <FormField label={GOAL_FORM_TEXTS.targetLabel} htmlFor="goal-target" error={errors.target?.message}>
        <Controller
          control={g.form.control}
          name="target"
          render={({ field }) => (
            <MoneyInput
              id="goal-target"
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={Boolean(errors.target)}
            />
          )}
        />
      </FormField>

      <FormField label={GOAL_FORM_TEXTS.dateLabel} htmlFor="goal-date" error={errors.targetDate?.message}>
        <Input
          id="goal-date"
          type="date"
          min={g.minDate}
          aria-invalid={Boolean(errors.targetDate)}
          {...g.form.register("targetDate")}
        />
      </FormField>

      <FormField label={GOAL_FORM_TEXTS.noteLabel} htmlFor="goal-note" error={errors.note?.message}>
        <Input
          id="goal-note"
          autoComplete="off"
          maxLength={GOAL_NOTE_MAX}
          aria-invalid={Boolean(errors.note)}
          {...g.form.register("note")}
        />
      </FormField>

      {g.submitError && <ErrorMessage message={g.submitError} />}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={g.isPending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={g.isPending}>
          {g.isPending ? SAVING_LABEL : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  );
}

type GoalFormDialogProps = GoalFormProps & { open: boolean };

export function GoalFormDialog({ open, ...form }: GoalFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && form.onClose()}>
      <DialogContent sheet>
        {/* Mounted only while open, so the form always starts from fresh defaults. */}
        <GoalForm {...form} />
      </DialogContent>
    </Dialog>
  );
}
