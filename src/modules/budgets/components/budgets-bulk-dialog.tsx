"use client";

import { Tags } from "lucide-react";
import Link from "next/link";

import { CategoryAmountRow } from "@/components/shared/category-amount-row";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorMessage } from "@/components/shared/error-message";
import { StickyTotalsBar } from "@/components/shared/sticky-totals-bar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMonth } from "@/lib/dates";
import { formatPen } from "@/lib/money";

import { BUDGETS_BULK_TEXTS } from "../constants/budgets-bulk";
import { useBudgetsBulkForm } from "../hooks/use-budgets-bulk-form";

type BulkFormProps = { month: string; onClose: () => void };

function BudgetsBulkForm({ month, onClose }: BulkFormProps) {
  const b = useBudgetsBulkForm({ month, onSuccess: onClose });

  const header = (
    <DialogHeader>
      <DialogTitle>
        {BUDGETS_BULK_TEXTS.title} · <span className="capitalize">{formatMonth(month)}</span>
      </DialogTitle>
      <DialogDescription>{BUDGETS_BULK_TEXTS.description}</DialogDescription>
    </DialogHeader>
  );

  if (b.isLoading) {
    return (
      <div className="min-w-0 space-y-4">
        {header}
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (b.loadError) {
    return (
      <div className="min-w-0 space-y-4">
        {header}
        <ErrorMessage message={b.loadError} onRetry={b.reload} />
      </div>
    );
  }

  if (b.hasNoCategories) {
    return (
      <div className="min-w-0 space-y-4">
        {header}
        <EmptyState
          icon={Tags}
          title={BUDGETS_BULK_TEXTS.noCategoriesTitle}
          description={BUDGETS_BULK_TEXTS.noCategoriesDescription}
          action={
            <Link href="/categories" className={buttonVariants()}>
              {BUDGETS_BULK_TEXTS.goToCategories}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-4">
      {header}

      <section aria-label={BUDGETS_BULK_TEXTS.expensesTitle} className="space-y-1">
        <h3 className="text-[17px] font-semibold">{BUDGETS_BULK_TEXTS.expensesTitle}</h3>
        <ul className="divide-y divide-border">
          {b.rows.map((category) => (
            <CategoryAmountRow
              key={category.id}
              name={category.name}
              icon={category.icon}
              value={b.amountOf(category.id)}
              onChange={(value) => b.setAmount(category.id, value)}
            />
          ))}
        </ul>
      </section>

      <StickyTotalsBar>
        <dl aria-label="Total del presupuesto" className="grid grid-cols-2 gap-2 text-center text-sm">
          <div>
            <dt className="text-[13px] text-muted-foreground">{BUDGETS_BULK_TEXTS.total}</dt>
            <dd className="font-bold">{formatPen(b.totalCents)}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">{BUDGETS_BULK_TEXTS.categoriesCount}</dt>
            <dd className="font-bold">{b.count}</dd>
          </div>
        </dl>
        {b.submitError && <ErrorMessage message={b.submitError} />}
        {b.count === 0 && <p className="text-center text-[13px] text-muted-foreground">{BUDGETS_BULK_TEXTS.noAmounts}</p>}
        <Button type="button" className="w-full" disabled={!b.canSave} onClick={b.submit}>
          {b.isPending ? BUDGETS_BULK_TEXTS.saving : BUDGETS_BULK_TEXTS.save}
        </Button>
      </StickyTotalsBar>
    </div>
  );
}

type BudgetsBulkDialogProps = BulkFormProps & { open: boolean };

export function BudgetsBulkDialog({ open, ...form }: BudgetsBulkDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && form.onClose()}>
      <DialogContent sheet>
        {/* Mounted only while open, so it starts from what the month already has. */}
        <BudgetsBulkForm {...form} />
      </DialogContent>
    </Dialog>
  );
}
