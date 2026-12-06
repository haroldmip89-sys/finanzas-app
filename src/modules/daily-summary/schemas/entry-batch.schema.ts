import { z } from "zod";

import { MAX_CENTS, dateString } from "@/lib/validation";

import { BATCH_MESSAGES, MAX_BATCH_ENTRIES } from "../constants/entry-batch";

const entry = z.object({
  accountId: z.uuid("Cuenta inválida"),
  categoryId: z.uuid("Categoría inválida"),
  type: z.enum(["income", "expense"], { error: "Tipo inválido" }),
  amountCents: z
    .number("Monto inválido")
    .int("Monto inválido")
    .min(1, "El monto debe ser mayor a 0")
    .max(MAX_CENTS, "Monto fuera de rango"),
});

/** Server contract: one date and one key for every movement of the summary. */
export const entryBatchSchema = z.object({
  idempotencyKey: z.uuid("Clave inválida"),
  date: dateString,
  entries: z
    .array(entry)
    .min(1, BATCH_MESSAGES.noEntries)
    .max(MAX_BATCH_ENTRIES, BATCH_MESSAGES.tooMany),
});

export type EntryBatchInput = z.input<typeof entryBatchSchema>;
export type EntryBatchEntry = z.infer<typeof entry>;

export type EntryBatchResult = {
  /** Movements created by this call (0 when it was a repeat of a saved summary). */
  created: number;
  expenseCents: number;
  incomeCents: number;
  /** True when the same key had already been saved: nothing was created again. */
  replayed: boolean;
};
