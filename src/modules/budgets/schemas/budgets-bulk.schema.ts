import { z } from "zod";

import { AMOUNT_INVALID_MESSAGE, AMOUNT_OUT_OF_RANGE_MESSAGE, AMOUNT_POSITIVE_MESSAGE, MAX_CENTS } from "@/lib/validation";

import { BUDGETS_BULK_MAX } from "../constants/budgets-bulk";
import { monthSchema } from "./budget.schema";

const entry = z.object({
  categoryId: z.uuid("Elige una categoría"),
  amountCents: z
    .number(AMOUNT_INVALID_MESSAGE)
    .int(AMOUNT_INVALID_MESSAGE)
    .min(1, AMOUNT_POSITIVE_MESSAGE)
    .max(MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE),
});

/** Server contract of "Presupuesto del mes": one month and the categories with their amounts. */
export const budgetsBulkSchema = z.object({
  month: monthSchema,
  entries: z
    .array(entry)
    .min(1, "Escribe al menos un importe")
    .max(BUDGETS_BULK_MAX, `Máximo ${BUDGETS_BULK_MAX} categorías`)
    .refine((list) => new Set(list.map((e) => e.categoryId)).size === list.length, "Una categoría está repetida"),
});

export type BudgetsBulkInput = z.input<typeof budgetsBulkSchema>;
