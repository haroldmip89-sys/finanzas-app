"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

type NegativeBalanceCheckboxProps = {
  id: string;
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

/**
 * "Saldo negativo": the sign of an amount, chosen with a checkbox so the amount
 * field can keep the numeric keyboard (which has no minus key).
 */
export function NegativeBalanceCheckbox({ id, label, checked, onCheckedChange }: NegativeBalanceCheckboxProps) {
  return (
    <div className="flex min-h-11 items-center gap-3">
      <Checkbox id={id} checked={checked} onCheckedChange={(value) => onCheckedChange(value === true)} />
      <Label htmlFor={id} className="cursor-pointer text-sm font-medium">
        {label}
      </Label>
    </div>
  );
}
