import { z } from "zod";

import { AMOUNT_INVALID_MESSAGE, AMOUNT_OUT_OF_RANGE_MESSAGE, ID_INVALID_MESSAGE, MAX_CENTS, dateString } from "@/lib/validation";

/** Close one period: how much of its positive balance is reserved, and from which account. */
export const closePeriodSchema = z
  .object({
    from: dateString,
    reservedCents: z
      .number(AMOUNT_INVALID_MESSAGE)
      .int(AMOUNT_INVALID_MESSAGE)
      .min(0, AMOUNT_INVALID_MESSAGE)
      .max(MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE),
    sourceAccountId: z.uuid("Elige la cuenta de origen").nullable(),
  })
  .refine((c) => c.reservedCents === 0 || c.sourceAccountId !== null, {
    path: ["sourceAccountId"],
    message: "Elige la cuenta de origen",
  });

export type ClosePeriodInput = z.infer<typeof closePeriodSchema>;

export const closingIdSchema = z.uuid(ID_INVALID_MESSAGE);
