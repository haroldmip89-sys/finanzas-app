"use client";
import { ChevronDown } from "lucide-react";
import { FilterSelect } from "@/components/shared/filter-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useBalanceVisibility } from "@/hooks/use-balance-visibility";
import { MASKED_AMOUNT } from "@/lib/balance-privacy";
import { formatPen } from "@/lib/money";

import type { FilterTotal } from "../filter-total";
import type { FilterState } from "../hooks/use-transaction-filters";
import type { TransactionType } from "../types/transaction.types";

type Option = { id: string; name: string };
type TransactionFiltersProps = {
  filters: FilterState;
  onChange: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  onReset: () => void;
  isFiltered: boolean;
  /** The total of what is filtered, written next to the title (null when nothing is filtered). */
  total?: FilterTotal | null;
  accountOptions: Option[];
  categoryOptions: Option[];
};
const TYPE_OPTIONS = [
  { value: "expense", label: "Gastos" },
  { value: "income", label: "Ingresos" },
];

export function TransactionFilters({
  filters,
  onChange,
  onReset,
  isFiltered,
  total,
  accountOptions,
  categoryOptions,
}: TransactionFiltersProps) {
  const { hidden } = useBalanceVisibility();
  const accounts = accountOptions.map((a) => ({ value: a.id, label: a.name }));
  const categories = categoryOptions.map((c) => ({ value: c.id, label: c.name }));

  return (
    <details className="group rounded-2xl border border-border bg-card p-4">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-[15px] font-semibold [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 items-center gap-2">
          Filtros
          {isFiltered && <span className="text-xs font-normal text-muted-foreground">Activos</span>}
          {total && (
            // Same line as the title, so the cards below do not move.
            <span className="min-w-0 truncate text-xs font-semibold text-foreground">
              {total.label} {hidden ? MASKED_AMOUNT : total.cents < 0 ? `−${formatPen(-total.cents)}` : formatPen(total.cents)}
            </span>
          )}
        </span>
        <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <div className="space-y-1.5">
          <Label htmlFor="filter-from">Desde</Label>
          <Input id="filter-from" type="date" value={filters.from} onChange={(e) => onChange("from", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-to">Hasta</Label>
          <Input id="filter-to" type="date" value={filters.to} onChange={(e) => onChange("to", e.target.value)} />
        </div>
        <FilterSelect id="filter-type" label="Tipo" value={filters.type} options={TYPE_OPTIONS} onChange={(v) => onChange("type", v as TransactionType | "")} />
        <FilterSelect id="filter-account" label="Cuenta" value={filters.accountId} options={accounts} allLabel="Todas" onChange={(v) => onChange("accountId", v)} />
        <FilterSelect id="filter-category" label="Categoría" value={filters.categoryId} options={categories} allLabel="Todas" onChange={(v) => onChange("categoryId", v)} />
        <div className="flex items-end">
          <Button type="button" variant="outline" className="w-full" onClick={onReset} disabled={!isFiltered}>Limpiar</Button>
        </div>
      </div>
    </details>
  );
}
