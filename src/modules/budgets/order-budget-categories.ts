import { DEFAULT_CATEGORIES } from "@/modules/categories/constants/default-categories";

type CategoryLike = { name: string; kind: "income" | "expense"; systemKey: string | null };

const BASE_ORDER = new Map(
  DEFAULT_CATEGORIES.filter((c) => c.kind === "expense").map((c, index) => [c.name, index] as const),
);

/**
 * The expense categories to budget, for someone who may have no movements yet:
 * the base categories that come with the app first, in the order they come
 * (Alimentación, Transporte, Vivienda...), then the ones the person created, by name.
 * Income and system categories (balance adjustments) are left out.
 */
export function orderBudgetCategories<T extends CategoryLike>(all: T[]): T[] {
  return all
    .filter((c) => c.kind === "expense" && !c.systemKey)
    .sort((a, b) => {
      const pa = BASE_ORDER.get(a.name);
      const pb = BASE_ORDER.get(b.name);
      if (pa !== undefined && pb !== undefined) return pa - pb;
      if (pa !== undefined) return -1;
      if (pb !== undefined) return 1;
      return a.name.localeCompare(b.name, "es");
    });
}
