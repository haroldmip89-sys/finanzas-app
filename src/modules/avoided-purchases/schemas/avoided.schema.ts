import { z } from "zod";

import { isValidMonthKey } from "@/lib/dates";
import { penToCents } from "@/lib/money";
import { AMOUNT_INVALID_MESSAGE, AMOUNT_OUT_OF_RANGE_MESSAGE, AMOUNT_POSITIVE_MESSAGE, ID_INVALID_MESSAGE, MAX_CENTS, dateString } from "@/lib/validation";

export const AVOIDED_NOTE_MAX = 120;

const REASONS = ["not_needed", "out_of_budget", "can_wait", "other"] as const;
const STATUSES = ["avoided", "postponed"] as const;

const amountCents = z
  .number(AMOUNT_INVALID_MESSAGE)
  .int(AMOUNT_INVALID_MESSAGE)
  .min(1, AMOUNT_POSITIVE_MESSAGE)
  .max(MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE);

/** Optional note: trimmed, up to 120 characters, empty becomes null. */
const note = z
  .string()
  .trim()
  .max(AVOIDED_NOTE_MAX, `Máximo ${AVOIDED_NOTE_MAX} caracteres`)
  .nullish()
  .transform((v) => (v ? v : null));

const status = z.enum(STATUSES, { error: "Estado inválido" });

/** Pauses offered by "Pensarlo": 10 minutes or 24 hours. */
export const PAUSE_MINUTES = [10, 1440] as const;
export const pauseMinutesSchema = z.union([z.literal(10), z.literal(1440)], {
  error: "Pausa inválida",
});

/** Server contract: only the amount is required; the rest is optional. */
export const avoidedInputSchema = z.object({
  amountCents,
  date: dateString,
  categoryId: z.uuid("Categoría inválida").nullish().transform((v) => v ?? null),
  reason: z.enum(REASONS, { error: "Motivo inválido" }).nullish().transform((v) => v ?? null),
  note,
  status: status.default("avoided"),
  /** Only for postponed purchases: ask again after this many minutes. */
  remindInMinutes: pauseMinutesSchema.nullish().transform((v) => v ?? null),
});

export const avoidedIdSchema = z.uuid(ID_INVALID_MESSAGE);
export const avoidedStatusSchema = status;
export const avoidedMonthSchema = z
  .string("Mes inválido")
  .refine(isValidMonthKey, "Mes inválido");

/** Form contract: the user types the amount in PEN; "" means "none". */
export const avoidedFormSchema = z.object({
  amount: z.string().trim().refine((v) => {
    const cents = penToCents(v);
    return cents !== null && cents > 0;
  }, "Ingresa un monto mayor a 0, ej. 89.90"),
  date: dateString,
  categoryId: z.string(),
  reason: z.union([z.enum(REASONS), z.literal("")]),
  note: z.string().trim().max(AVOIDED_NOTE_MAX, `Máximo ${AVOIDED_NOTE_MAX} caracteres`),
  status,
});

export type AvoidedInput = z.input<typeof avoidedInputSchema>;
export type AvoidedData = z.output<typeof avoidedInputSchema>;
export type AvoidedFormValues = z.infer<typeof avoidedFormSchema>;

/** Converts validated form values to the server contract. */
export function toAvoidedInput(values: AvoidedFormValues): AvoidedInput {
  return {
    amountCents: penToCents(values.amount) ?? 0,
    date: values.date,
    categoryId: values.categoryId || null,
    reason: values.reason || null,
    note: values.note || null,
    status: values.status,
  };
}
