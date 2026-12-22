"use client";

import { AccountPicker } from "@/components/shared/account-picker";
import { ErrorMessage } from "@/components/shared/error-message";
import { FormField } from "@/components/shared/form-field";
import { LARGE_AMOUNT_INPUT_CLASS, MoneyInput } from "@/components/shared/money-input";
import { StickyTotalsBar } from "@/components/shared/sticky-totals-bar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDayMonth } from "@/lib/dates";
import { formatPen } from "@/lib/money";

import { CLOSING_TEXTS } from "../constants/closings";
import { useClosingForm } from "../hooks/use-closing-form";
import { usePendingClosings } from "../hooks/use-closings";
import type { NextClosing } from "../types/closing.types";

function signedPen(cents: number): string {
  return cents < 0 ? `−${formatPen(-cents)}` : formatPen(cents);
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex justify-between gap-3 font-bold" : "flex justify-between gap-3"}>
      <dt className={strong ? undefined : "text-muted-foreground"}>{label}</dt>
      <dd className={strong ? undefined : "font-semibold"}>{value}</dd>
    </div>
  );
}

function ClosingForm({ next, onClose }: { next: NextClosing; onClose: () => void }) {
  const c = useClosingForm({ next, onSuccess: onClose });

  return (
    <form
      noValidate
      className="min-w-0 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (c.canSubmit) void c.submit();
      }}
    >
      <DialogHeader>
        <DialogTitle pose={c.positive ? "celebrating" : "thinking"}>{CLOSING_TEXTS.dialogTitle}</DialogTitle>
        <DialogDescription>
          {formatDayMonth(next.from)} a {formatDayMonth(next.to)} · {CLOSING_TEXTS.dialogDescription}
        </DialogDescription>
      </DialogHeader>

      <dl className="space-y-2.5 rounded-2xl bg-background p-4 text-sm">
        <Row label={CLOSING_TEXTS.income} value={formatPen(next.incomeCents)} />
        <Row label={CLOSING_TEXTS.expense} value={formatPen(next.expenseCents)} />
        <div className="h-px bg-border" />
        <Row label={CLOSING_TEXTS.balance} value={signedPen(next.balanceCents)} strong />
      </dl>

      {c.canReserve && c.isVirtual ? (
        <FormField
          label={CLOSING_TEXTS.amountLabel}
          htmlFor="closing-amount"
          hint={`${CLOSING_TEXTS.amountHint} ${CLOSING_TEXTS.virtualHint}`}
          error={c.errorText}
        >
          <MoneyInput
            id="closing-amount"
            className={LARGE_AMOUNT_INPUT_CLASS}
            value={c.amount}
            onValueChange={c.setAmount}
            aria-invalid={Boolean(c.errorText)}
          />
        </FormField>
      ) : c.canReserve ? (
        c.sources.length === 0 ? (
          <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Necesitas otra cuenta con saldo para reservar.</p>
        ) : (
          <>
            <FormField label={CLOSING_TEXTS.sourceLabel} htmlFor="closing-source">
              <AccountPicker label={CLOSING_TEXTS.sourceLabel} value={c.chosenId} options={c.sources} onChange={c.chooseSource} />
              <p className="mt-2 text-[13px] text-muted-foreground">Saldo: {formatPen(c.chosenBalanceCents)}</p>
            </FormField>
            <FormField label={CLOSING_TEXTS.amountLabel} htmlFor="closing-amount" hint={CLOSING_TEXTS.amountHint} error={c.errorText}>
              <MoneyInput
                id="closing-amount"
                className={LARGE_AMOUNT_INPUT_CLASS}
                value={c.amount}
                onValueChange={c.setAmount}
                aria-invalid={Boolean(c.errorText)}
              />
            </FormField>
          </>
        )
      ) : (
        <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
          {c.positive && !c.hasPiggy ? CLOSING_TEXTS.noPiggy : CLOSING_TEXTS.noPositive}
        </p>
      )}

      {c.submitError && <ErrorMessage message={c.submitError} />}

      <StickyTotalsBar>
        <dl aria-label="Total del cierre" className="grid grid-cols-2 gap-2 text-center text-sm">
          <div>
            <dt className="text-[13px] text-muted-foreground">{CLOSING_TEXTS.reserve}</dt>
            <dd className="font-bold">{formatPen(c.reservedCents)}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">{CLOSING_TEXTS.unreserved}</dt>
            <dd className="font-bold">{formatPen(Math.max(c.unreservedCents, 0))}</dd>
          </div>
        </dl>
        <Button type="submit" className="w-full" disabled={!c.canSubmit}>
          {c.isPending ? CLOSING_TEXTS.confirming : CLOSING_TEXTS.confirm}
        </Button>
      </StickyTotalsBar>
    </form>
  );
}

function ClosingContent({ onClose }: { onClose: () => void }) {
  const pending = usePendingClosings(true);

  if (pending.isPending) return <Skeleton className="h-64 rounded-2xl" />;
  if (pending.isError || !pending.data?.next) {
    return <ErrorMessage message={CLOSING_TEXTS.loadError} onRetry={() => pending.refetch()} />;
  }
  return <ClosingForm key={pending.data.next.from} next={pending.data.next} onClose={onClose} />;
}

type ClosingDialogProps = { open: boolean; onClose: () => void };

/** Closes the oldest pending period: its balance and how much to reserve. */
export function ClosingDialog({ open, onClose }: ClosingDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent sheet>
        <ClosingContent onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
