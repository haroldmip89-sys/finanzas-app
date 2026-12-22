import { z } from "zod";

import { penToCents } from "@/lib/money";
import { AMOUNT_INVALID_MESSAGE, AMOUNT_OUT_OF_RANGE_MESSAGE, AMOUNT_POSITIVE_MESSAGE, ID_INVALID_MESSAGE, MAX_CENTS, dateString } from "@/lib/validation";

import { GOAL_NAME_MAX, GOAL_NOTE_MAX } from "../constants/goals";

const name = z
  .string("Escribe un nombre")
  .trim()
  .min(1, "Escribe un nombre")
  .max(GOAL_NAME_MAX, `Máximo ${GOAL_NAME_MAX} caracteres`);

/** Optional note: trimmed, up to 120 characters, empty becomes null. */
const note = z
  .string()
  .trim()
  .max(GOAL_NOTE_MAX, `Máximo ${GOAL_NOTE_MAX} caracteres`)
  .nullish()
  .transform((v) => (v ? v : null));

const targetCents = z
  .number(AMOUNT_INVALID_MESSAGE)
  .int(AMOUNT_INVALID_MESSAGE)
  .min(1, AMOUNT_POSITIVE_MESSAGE)
  .max(MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE);

const contributionCents = z
  .number(AMOUNT_INVALID_MESSAGE)
  .int(AMOUNT_INVALID_MESSAGE)
  .refine((v) => v !== 0, "El monto no puede ser 0")
  .refine((v) => Math.abs(v) <= MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE);

/** Server contract of a goal: name and target are required. */
export const goalInputSchema = z.object({
  name,
  targetCents,
  targetDate: dateString.nullish().transform((v) => v ?? null),
  note,
});

/** Server contract of a contribution (positive) or a withdrawal (negative). */
export const contributionInputSchema = z.object({
  amountCents: contributionCents,
  // Assigned from the piggy bank (only when it is on); not editable once saved.
  fromPiggy: z.boolean().optional(),
  date: dateString,
  note,
});

export const goalIdSchema = z.uuid(ID_INVALID_MESSAGE);
export const contributionIdSchema = z.uuid(ID_INVALID_MESSAGE);

/** Form contract of a goal: the target is typed in PEN; "" in the date means none. */
export const goalFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Escribe un nombre")
    .max(GOAL_NAME_MAX, `Máximo ${GOAL_NAME_MAX} caracteres`),
  target: z.string().trim().refine((v) => {
    const cents = penToCents(v);
    return cents !== null && cents > 0;
  }, "Ingresa un monto mayor a 0, ej. 1500"),
  targetDate: z.union([dateString, z.literal("")]),
  note: z.string().trim().max(GOAL_NOTE_MAX, `Máximo ${GOAL_NOTE_MAX} caracteres`),
});

/** Form contract of a contribution: a kind and a positive amount in PEN. */
export const contributionFormSchema = z.object({
  kind: z.enum(["add", "withdraw"]),
  amount: z.string().trim().refine((v) => {
    const cents = penToCents(v);
    return cents !== null && cents > 0;
  }, "Ingresa un monto mayor a 0, ej. 150"),
  date: dateString,
  note: z.string().trim().max(GOAL_NOTE_MAX, `Máximo ${GOAL_NOTE_MAX} caracteres`),
});

export type GoalInput = z.input<typeof goalInputSchema>;
export type ContributionInput = z.input<typeof contributionInputSchema>;
export type GoalFormValues = z.infer<typeof goalFormSchema>;
export type ContributionFormValues = z.infer<typeof contributionFormSchema>;

export function toGoalInput(values: GoalFormValues): GoalInput {
  return {
    name: values.name,
    targetCents: penToCents(values.target) ?? 0,
    targetDate: values.targetDate || null,
    note: values.note || null,
  };
}

export function toContributionInput(values: ContributionFormValues, fromPiggy = false): ContributionInput {
  const cents = penToCents(values.amount) ?? 0;
  return {
    amountCents: values.kind === "withdraw" ? -cents : cents,
    fromPiggy,
    date: values.date,
    note: values.note || null,
  };
}
