"use client";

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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPen } from "@/lib/money";

import { SUMMARY_TEXT, dayMovementsReminder } from "../constants/daily-summary";
import { useDailySummaryForm } from "../hooks/use-daily-summary-form";

type SummaryFormProps = { onClose: () => void };

function signedPen(cents: number): string {
  return cents < 0 ? `−${formatPen(-cents)}` : formatPen(cents);
}

function DailySummaryForm({ onClose }: SummaryFormProps) {
  const s = useDailySummaryForm({ onSuccess: onClose });

  const header = (
    <DialogHeader>
      <DialogTitle pose="celebrating">{SUMMARY_TEXT.title}</DialogTitle>
      <DialogDescription>{SUMMARY_TEXT.description}</DialogDescription>
    </DialogHeader>
  );

  if (s.isLoading) {
    return (
      <div className="min-w-0 space-y-4">
        {header}
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (s.loadError) {
    return (
      <div className="min-w-0 space-y-4">
        {header}
        <ErrorMessage message="No pudimos cargar tus cuentas y categorías. Tus datos están a salvo." onRetry={s.reload} />
      </div>
    );
  }

  if (s.hasNoAccounts) {
    return (
      <div className="min-w-0 space-y-4">
        {header}
        <EmptyState
          title={SUMMARY_TEXT.noAccountsTitle}
          description={SUMMARY_TEXT.noAccountsDescription}
          action={
            <Link href="/accounts" className={buttonVariants()}>
              {SUMMARY_TEXT.goToAccounts}
            </Link>
          }
        />
      </div>
    );
  }

  const section = (type: "expense" | "income", title: string) => {
    const { featured, rest } = s.sections[type];
    const visible = s.expanded[type] ? [...featured, ...rest] : featured;
    return (
      <section aria-label={title} className="space-y-1">
        <h3 className="text-[17px] font-semibold">{title}</h3>
        <ul className="divide-y divide-border">
          {visible.map((category) => (
            <CategoryAmountRow
              key={category.id}
              name={category.name}
              icon={category.icon}
              value={s.amountOf(category.id)}
              onChange={(value) => s.setAmount(category.id, value)}
            />
          ))}
        </ul>
        {rest.length > 0 && (
          <Button type="button" variant="ghost" size="sm" onClick={() => s.toggleExpanded(type)} aria-expanded={s.expanded[type]}>
            {s.expanded[type] ? SUMMARY_TEXT.showLess : SUMMARY_TEXT.showAll}
          </Button>
        )}
      </section>
    );
  };

  return (
    <div className="min-w-0 space-y-4">
      {header}

      <div className="space-y-1.5">
        <label htmlFor="summary-date" className="text-sm font-medium">
          {SUMMARY_TEXT.date}
        </label>
        <Input id="summary-date" type="date" max={s.today} value={s.date} onChange={(e) => s.setDate(e.target.value)} />
        {s.registeredCount > 0 && (
          <p role="status" className="text-[13px] font-semibold text-warning">
            {dayMovementsReminder(s.registeredCount, s.date === s.today)}
          </p>
        )}
      </div>

      <Tabs className="min-w-0" value={s.activeAccountId ?? ""} onValueChange={(value) => s.selectAccount(String(value))}>
        <TabsList aria-label={SUMMARY_TEXT.accountsLabel} className="w-full justify-start overflow-x-auto">
          {s.accounts.map((account) => (
            <TabsTrigger
              key={account.id}
              value={account.id}
              // The chosen account is painted in the violet of the brand so it stands out.
              className="flex-none px-4 data-active:bg-primary data-active:text-primary-foreground dark:data-active:text-primary-foreground"
            >
              {account.name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {section("expense", SUMMARY_TEXT.expenses)}
      {section("income", SUMMARY_TEXT.incomes)}

      <StickyTotalsBar>
        <dl aria-label="Total del resumen" className="grid grid-cols-3 gap-2 text-center text-sm">
          <div>
            <dt className="text-[13px] text-muted-foreground">{SUMMARY_TEXT.totalExpenses}</dt>
            <dd className="font-bold">{formatPen(s.totals.expenseCents)}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">{SUMMARY_TEXT.totalIncomes}</dt>
            <dd className="font-bold text-income">{formatPen(s.totals.incomeCents)}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">{SUMMARY_TEXT.net}</dt>
            <dd className="font-bold">{signedPen(s.totals.netCents)}</dd>
          </div>
        </dl>
        {s.submitError && <ErrorMessage message={s.submitError} />}
        {s.entryCount === 0 && <p className="text-center text-[13px] text-muted-foreground">{SUMMARY_TEXT.noEntries}</p>}
        <Button type="button" className="w-full" disabled={!s.canSave} onClick={s.submit}>
          {s.isPending ? SUMMARY_TEXT.saving : SUMMARY_TEXT.save}
        </Button>
      </StickyTotalsBar>
    </div>
  );
}

type DailySummaryDialogProps = SummaryFormProps & { open: boolean };

export function DailySummaryDialog({ open, onClose }: DailySummaryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent sheet>
        {/* Mounted only while open, so it always starts empty and with a new key. */}
        <DailySummaryForm onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
