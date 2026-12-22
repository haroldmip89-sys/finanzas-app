"use client";

import { Check } from "lucide-react";

import { ACCOUNT_COLOR_KEYS, type AccountColorKey } from "@/lib/account-colors";
import { cn } from "@/lib/utils";

import { ACCOUNT_COLOR_STYLES } from "@/lib/account-color-styles";

type AccountColorPickerProps = {
  value: AccountColorKey;
  onChange: (color: AccountColorKey) => void;
  /** Accessible name of the group. */
  label?: string;
};

/** Swatches to choose the reference colour of an account; the chosen one shows a check. */
export function AccountColorPicker({ value, onChange, label = "Color de la cuenta" }: AccountColorPickerProps) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {ACCOUNT_COLOR_KEYS.map((key) => {
        const style = ACCOUNT_COLOR_STYLES[key];
        const selected = key === value;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={style.label}
            title={style.label}
            onClick={() => onChange(key)}
            className={cn(
              "flex size-11 items-center justify-center rounded-full border-2 outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
              style.bg,
              style.onBg,
              selected ? "border-foreground" : "border-transparent hover:scale-105",
            )}
          >
            {selected && <Check aria-hidden="true" className="size-5" />}
          </button>
        );
      })}
    </div>
  );
}
