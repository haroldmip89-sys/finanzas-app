"use client";

import { accountColorStyle } from "@/lib/account-color-styles";
import { cn } from "@/lib/utils";

import type { SelectOption } from "./entity-select";

type AccountPickerProps = {
  options: SelectOption[];
  /** Selected account id, or "" when none is chosen. */
  value: string;
  onChange: (id: string) => void;
  /** Accessible name of the group, e.g. "Cuenta de origen". */
  label: string;
};

/**
 * The accounts as buttons, in the order they come (the most used first). The chosen
 * one is painted with the colour of the account; the others show it as a small dot.
 */
export function AccountPicker({ options, value, onChange, label }: AccountPickerProps) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {options.map((option) => {
        const color = accountColorStyle(option.color);
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={cn(
              "flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-2xl border px-3 text-[15px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
              selected ? `${color.bg} ${color.onBg} border-transparent` : "border-input bg-transparent text-foreground hover:bg-muted",
            )}
          >
            {!selected && <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full", color.dot)} />}
            <span className="min-w-0 truncate">{option.name}</span>
          </button>
        );
      })}
    </div>
  );
}
