import { z } from "zod";

import { ACCOUNT_COLOR_KEYS, DEFAULT_ACCOUNT_COLOR } from "@/lib/account-colors";
import { centsToPen, composeSignedAmount, penToCents } from "@/lib/money";
import { AMOUNT_INVALID_MESSAGE, AMOUNT_OUT_OF_RANGE_MESSAGE, ID_INVALID_MESSAGE, MAX_CENTS } from "@/lib/validation";

export const ACCOUNT_TYPES = ["cash", "bank", "card", "wallet"] as const;

const name = z
  .string()
  .trim()
  .min(1, "El nombre es obligatorio")
  .max(50, "Máximo 50 caracteres");

const type = z.enum(ACCOUNT_TYPES, { error: "Elige un tipo de cuenta" });

const color = z.enum(ACCOUNT_COLOR_KEYS, { error: "Elige un color" });

/** Server contract: the balance travels as integer cents of PEN. */
export const accountInputSchema = z.object({
  name,
  type,
  initialBalanceCents: z
    .number(AMOUNT_INVALID_MESSAGE)
    .int(AMOUNT_INVALID_MESSAGE)
    .min(-MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE)
    .max(MAX_CENTS, AMOUNT_OUT_OF_RANGE_MESSAGE),
  // false = reserve (not counted as available money). Cards ignore it.
  includeInAvailable: z.boolean().optional(),
  // Reference colour; violet when it is not given.
  color: color.default(DEFAULT_ACCOUNT_COLOR),
});

/** Form contract: the user types the balance in PEN ("12.50"). */
export const accountFormSchema = z.object({
  name,
  type,
  initialBalance: z
    .string()
    .trim()
    // Empty means 0 (the field only shows a placeholder).
    .refine(
      (v) => v === "" || penToCents(v) !== null,
      "Ingresa un monto válido, ej. 120.50",
    ),
  includeInAvailable: z.boolean().optional(),
  color: color.optional(),
  // The sign comes from a checkbox, so the amount is typed with the numeric keyboard.
  negative: z.boolean().optional(),
});

export const accountIdSchema = z.uuid(ID_INVALID_MESSAGE);

export const listAccountsSchema = z.object({
  includeArchived: z.boolean().default(false),
});

/** What the server accepts; the colour may be left out (it is violet then). */
export type AccountInput = z.input<typeof accountInputSchema>;
export type AccountFormValues = z.infer<typeof accountFormSchema>;

/**
 * A card's balance is a debt: the user types it as a positive number and it is
 * stored as a negative balance. Other accounts keep the sign as typed.
 */
function signedBalance(type: AccountInput["type"], typedCents: number): number {
  return type === "card" && typedCents !== 0 ? -typedCents : typedCents;
}

/** Converts validated form values to the server contract. */
export function toAccountInput(values: AccountFormValues): AccountInput {
  const signedText = composeSignedAmount(values.initialBalance, values.negative);
  const typed = signedText === "" ? 0 : (penToCents(signedText) ?? 0);
  return {
    name: values.name,
    type: values.type,
    initialBalanceCents: signedBalance(values.type, typed),
    // A card is debt, never available money: it always counts as "included".
    includeInAvailable: values.type === "card" ? true : values.includeInAvailable,
    color: values.color ?? DEFAULT_ACCOUNT_COLOR,
  };
}

/** The initial balance as the form shows it (a card's debt is positive). */
export function balanceToFormValue(type: AccountInput["type"], balanceCents: number): string {
  return centsToPen(signedBalance(type, balanceCents));
}
