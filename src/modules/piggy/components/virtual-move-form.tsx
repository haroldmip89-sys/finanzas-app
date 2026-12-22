"use client";

import { ErrorMessage } from "@/components/shared/error-message";
import { FormField } from "@/components/shared/form-field";
import { LARGE_AMOUNT_INPUT_CLASS, MoneyInput } from "@/components/shared/money-input";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatPen } from "@/lib/money";

import { VIRTUAL_MOVE_TEXTS } from "../constants/piggy";
import { useVirtualMoveForm, type VirtualMoveKind } from "../hooks/use-virtual-move-form";

type VirtualMoveFormProps = { kind: VirtualMoveKind; onClose: () => void };

/** The body of "Reservar" / "Liberar" for the virtual piggy bank: an amount, with what can be moved. */
export function VirtualMoveForm({ kind, onClose }: VirtualMoveFormProps) {
  const v = useVirtualMoveForm({ kind, onSuccess: onClose });
  const isReserve = kind === "reserve";

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        void v.submit();
      }}
    >
      <DialogHeader>
        <DialogTitle pose={isReserve ? "rich" : "happy"}>
          {isReserve ? VIRTUAL_MOVE_TEXTS.reserveTitle : VIRTUAL_MOVE_TEXTS.releaseTitle}
        </DialogTitle>
        <DialogDescription>
          {isReserve ? VIRTUAL_MOVE_TEXTS.reserveDescription : VIRTUAL_MOVE_TEXTS.releaseDescription}
        </DialogDescription>
      </DialogHeader>

      <FormField
        label={VIRTUAL_MOVE_TEXTS.amountLabel}
        htmlFor="virtual-amount"
        hint={`${isReserve ? VIRTUAL_MOVE_TEXTS.availableLabel : VIRTUAL_MOVE_TEXTS.inPiggyLabel}: ${formatPen(v.maxCents)}`}
        error={v.tooMuch ? v.tooMuchText : undefined}
      >
        <MoneyInput
          id="virtual-amount"
          className={LARGE_AMOUNT_INPUT_CLASS}
          autoFocus
          value={v.amount}
          onValueChange={v.setAmount}
          aria-invalid={v.tooMuch}
        />
      </FormField>

      {v.submitError && <ErrorMessage message={v.submitError} />}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={v.isPending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!v.canSubmit}>
          {isReserve
            ? v.isPending ? VIRTUAL_MOVE_TEXTS.reserving : VIRTUAL_MOVE_TEXTS.reserveConfirm
            : v.isPending ? VIRTUAL_MOVE_TEXTS.releasing : VIRTUAL_MOVE_TEXTS.releaseConfirm}
        </Button>
      </DialogFooter>
    </form>
  );
}
