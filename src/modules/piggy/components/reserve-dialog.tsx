"use client";

import { AccountPicker } from "@/components/shared/account-picker";
import { ErrorMessage } from "@/components/shared/error-message";
import { FormField } from "@/components/shared/form-field";
import { LARGE_AMOUNT_INPUT_CLASS, MoneyInput } from "@/components/shared/money-input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPen } from "@/lib/money";

import { RESERVE_TEXTS } from "../constants/piggy";
import { useReserveForm } from "../hooks/use-reserve-form";
import { VirtualMoveForm } from "./virtual-move-form";

function ReserveForm({ onClose }: { onClose: () => void }) {
  const r = useReserveForm({ onSuccess: onClose });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        void r.submit();
      }}
    >
      <DialogHeader>
        <DialogTitle pose="rich">{RESERVE_TEXTS.title}</DialogTitle>
        <DialogDescription>{RESERVE_TEXTS.description}</DialogDescription>
      </DialogHeader>

      {r.isLoading ? (
        <Skeleton className="h-24 rounded-2xl" />
      ) : r.sources.length === 0 ? (
        <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">{RESERVE_TEXTS.noSources}</p>
      ) : (
        <>
          <FormField label={RESERVE_TEXTS.sourceLabel} htmlFor="reserve-source">
            <AccountPicker label={RESERVE_TEXTS.sourceLabel} value={r.chosenId} options={r.sources} onChange={r.chooseSource} />
            <p className="mt-2 text-[13px] text-muted-foreground">Saldo: {formatPen(r.chosenBalanceCents)}</p>
          </FormField>

          <FormField
            label={RESERVE_TEXTS.amountLabel}
            htmlFor="reserve-amount"
            error={r.tooMuch ? "El importe supera el saldo de la cuenta." : undefined}
          >
            <MoneyInput
              id="reserve-amount"
              className={LARGE_AMOUNT_INPUT_CLASS}
              autoFocus
              value={r.amount}
              onValueChange={r.setAmount}
              aria-invalid={r.tooMuch}
            />
          </FormField>
        </>
      )}

      {r.submitError && <ErrorMessage message={r.submitError} />}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={r.isPending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!r.canSubmit}>
          {r.isPending ? RESERVE_TEXTS.saving : RESERVE_TEXTS.confirm}
        </Button>
      </DialogFooter>
    </form>
  );
}

/** "account": a real transfer to the account piggy bank. "reserve" / "release": the virtual piggy bank (spec 031). */
export type ReserveDialogMode = "account" | "reserve" | "release";

type ReserveDialogProps = { open: boolean; onClose: () => void; mode?: ReserveDialogMode };

/** "Reservar" and "Liberar": a real transfer to the piggy bank account, or an amount set apart virtually. */
export function ReserveDialog({ open, onClose, mode = "account" }: ReserveDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        {/* Mounted only while open, so it always starts empty. */}
        {mode === "account" ? <ReserveForm onClose={onClose} /> : <VirtualMoveForm kind={mode} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
