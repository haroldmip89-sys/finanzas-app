"use client";

import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { sanitizeMoneyInput } from "@/lib/money";

/** Big, centred amount for the forms where the amount is the main thing to type. */
export const LARGE_AMOUNT_INPUT_CLASS =
  "h-16 rounded-2xl bg-background px-4 text-center text-4xl font-extrabold tracking-tight";

type MoneyInputProps = Omit<
  ComponentProps<typeof Input>,
  "value" | "onChange" | "type"
> & {
  value: string;
  onValueChange: (value: string) => void;
  allowNegative?: boolean;
};

/** Text field for PEN amounts: accepts only digits and up to 2 decimals. */
export function MoneyInput({
  value,
  onValueChange,
  allowNegative,
  placeholder = "0.00",
  ...props
}: MoneyInputProps) {
  return (
    <Input
      {...props}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      placeholder={placeholder}
      value={value}
      onChange={(event) =>
        onValueChange(sanitizeMoneyInput(event.target.value, { allowNegative }))
      }
    />
  );
}
