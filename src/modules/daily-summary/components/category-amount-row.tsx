"use client";

import { MoneyInput } from "@/components/shared/money-input";
import { CategoryIcon } from "@/modules/categories/components/category-icon";

type CategoryAmountRowProps = {
  name: string;
  icon: string | null;
  value: string;
  onChange: (value: string) => void;
};

/** One category with its amount box: the amount is typed right here, no selector. */
export function CategoryAmountRow({ name, icon, value, onChange }: CategoryAmountRowProps) {
  return (
    <li className="flex min-h-14 items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary dark:bg-primary/15">
        <CategoryIcon iconKey={icon} className="size-5" />
      </span>
      <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{name}</span>
      <MoneyInput
        aria-label={`Importe de ${name}`}
        value={value}
        onValueChange={onChange}
        className="w-28 shrink-0 text-right"
      />
    </li>
  );
}
