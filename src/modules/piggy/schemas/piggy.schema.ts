import { z } from "zod";

import { AMOUNT_INVALID_MESSAGE, AMOUNT_OUT_OF_RANGE_MESSAGE, AMOUNT_POSITIVE_MESSAGE, MAX_CENTS } from "@/lib/validation";

/** The two switches of the piggy bank settings and the chosen account. */
export const piggySettingsSchema = z
  .object({
    piggyEnabled: z.boolean("Valor inválido"),
    piggyAccountId: z.uuid("Elige la cuenta Alcancía").nullable(),
    closingEnabled: z.boolean("Valor inválido"),
  })
  .refine((s) => !s.piggyEnabled || s.piggyAccountId !== null, {
    path: ["piggyAccountId"],
    message: "Elige la cuenta Alcancía.",
  });

export type PiggySettingsInput = z.infer<typeof piggySettingsSchema>;

/** A reservation: money moved from an account to the piggy bank. */
export const reserveInputSchema = z.object({
  sourceAccountId: z.uuid("Elige la cuenta de origen"),
  amountCents: z
    .number(AMOUNT_INVALID_MESSAGE)
    .int(AMOUNT_INVALID_MESSAGE)
    .min(1, AMOUNT_POSITIVE_MESSAGE)
    .max(MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE),
});

export type ReserveInput = z.infer<typeof reserveInputSchema>;

/** What the app knows about the piggy bank of a person. */
export type PiggySettings = PiggySettingsInput & {
  /** Day closings were turned on (only later periods can be closed), or null. */
  closingEnabledAt: string | null;
};
