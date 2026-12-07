import { getCategoryIcon } from "@/components/shared/category-icon";
import { cn } from "@/lib/utils";

import type { FrequentCategory } from "../types/transaction.types";

type CategoryChipsProps = {
  categories: FrequentCategory[];
  value: string;
  onChange: (id: string) => void;
  onShowAll: () => void;
};

const TILE =
  "flex min-h-[72px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-2 text-center text-[13px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover";

/** Most used categories as one-tap tiles (icon over name), plus "Más" for the full list. */
export function CategoryChips({
  categories,
  value,
  onChange,
  onShowAll,
}: CategoryChipsProps) {
  return (
    <div role="radiogroup" aria-label="Categorías más usadas" className="grid grid-cols-3 gap-2">
      {categories.map((category) => {
        const Icon = getCategoryIcon(category.icon);
        const selected = category.id === value;
        return (
          <button
            key={category.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(category.id)}
            className={cn(
              TILE,
              selected
                ? "border-primary bg-primary/12 text-primary dark:bg-primary/15"
                : "border-input bg-transparent text-foreground hover:bg-muted",
            )}
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            <span className="w-full truncate">{category.name}</span>
          </button>
        );
      })}
      <button
        type="button"
        onClick={onShowAll}
        className={cn(TILE, "border-dashed border-input text-muted-foreground hover:bg-muted")}
      >
        Más…
      </button>
    </div>
  );
}
