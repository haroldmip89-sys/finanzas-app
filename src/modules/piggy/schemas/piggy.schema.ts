import { z } from "zod";

import { AMOUNT_INVALID_MESSAGE, AMOUNT_OUT_OF_RANGE_MESSAGE, AMOUNT_POSITIVE_MESSAGE, MAX_CENTS } from "@/lib/validation";

export const PIGGY_KINDS = ["account", "virtual"] as const;
export type PiggyKind = (typeof PIGGY_KINDS)[number];

/** The two switches of the piggy bank settings, how it is kept, and the chosen account. */
export const piggySettingsSchema = z
  .object({
    piggyEnabled: z.boolean("Valor inválido"),
    // Without it, a real account (what it was before the virtual piggy bank).
    piggyKind: z.enum(PIGGY_KINDS, "Valor inválido").optional(),
    piggyAccountId: z.uuid("Elige la cuenta Alcancía").nullable(),
    closingEnabled: z.boolean("Valor inválido"),
  })
  .refine((s) => !s.piggyEnabled || s.piggyKind === "virtual" || s.piggyAccountId !== null, {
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

/** A reservation or release in the virtual piggy bank: only the amount. */
export const virtualMoveSchema = z.object({
  amountCents: z
    .number(AMOUNT_INVALID_MESSAGE)
    .int(AMOUNT_INVALID_MESSAGE)
    .min(1, AMOUNT_POSITIVE_MESSAGE)
    .max(MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE),
});

export type VirtualMoveInput = z.infer<typeof virtualMoveSchema>;

/** What the app knows about the piggy bank of a person. */
export type PiggySettings = Omit<PiggySettingsInput, "piggyKind"> & {
  piggyKind: PiggyKind;
  /** Day closings were turned on (only later periods can be closed), or null. */
  closingEnabledAt: string | null;
};

/** A movement of the virtual piggy bank, for the list in its page. */
export type PiggyMovement = {
  id: string;
  kind: "reserve" | "release";
  amountCents: number;
  date: string;
  note: string | null;
  /** Made by a period closing. */
  fromClosing: boolean;
};

/** The three figures of the piggy bank: its total, what goals hold and what is free. */
export type PiggyOverview = { totalCents: number; assignedCents: number; freeCents: number };
