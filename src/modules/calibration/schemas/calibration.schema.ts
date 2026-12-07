import { z } from "zod";

import { composeSignedAmount, penToCents } from "@/lib/money";
import { AMOUNT_INVALID_MESSAGE, AMOUNT_OUT_OF_RANGE_MESSAGE, MAX_CENTS } from "@/lib/validation";

/** Server contract: the real balance travels as signed integer cents of PEN. */
export const calibrationInputSchema = z.object({
  accountId: z.uuid("Elige una cuenta"),
  realBalanceCents: z
    .number(AMOUNT_INVALID_MESSAGE)
    .int(AMOUNT_INVALID_MESSAGE)
    .min(-MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE)
    .max(MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE),
});

/** Form contract: the user types the real balance in PEN ("820.00") and marks "Saldo negativo" for a minus. */
export const calibrationFormSchema = z.object({
  accountId: z.string().min(1, "Elige una cuenta"),
  realBalance: z
    .string()
    .trim()
    .refine((v) => v !== "" && penToCents(v) !== null, "Ingresa un monto válido, ej. 820.00"),
  // The sign comes from a checkbox, so the amount is typed with the numeric keyboard.
  negative: z.boolean().optional(),
});

export type CalibrationInput = z.infer<typeof calibrationInputSchema>;
export type CalibrationFormValues = z.infer<typeof calibrationFormSchema>;

/**
 * Converts validated form values to the server contract. For a card the user
 * types the real debt (positive), which is a negative balance.
 */
export function toCalibrationInput(
  values: CalibrationFormValues,
  options: { isCard?: boolean } = {},
): CalibrationInput {
  const typed = penToCents(composeSignedAmount(values.realBalance, values.negative)) ?? 0;
  return {
    accountId: values.accountId,
    realBalanceCents: options.isCard && typed !== 0 ? -typed : typed,
  };
}
