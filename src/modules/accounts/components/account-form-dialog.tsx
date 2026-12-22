"use client";

import { PIGGY_TEXTS } from "@/modules/piggy/constants/piggy";
import { usePiggySettings } from "@/modules/piggy/hooks/use-piggy";
import { NegativeBalanceCheckbox } from "@/components/shared/negative-balance-checkbox";
import { Controller } from "react-hook-form";

import { ErrorMessage } from "@/components/shared/error-message";
import { FormField } from "@/components/shared/form-field";
import { InfoTip } from "@/components/shared/info-tip";
import { MoneyInput } from "@/components/shared/money-input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

import { DEFAULT_ACCOUNT_COLOR } from "@/lib/account-colors";
import { ACCOUNT_FORM_TEXTS } from "../constants/account-form-texts";
import { AccountColorPicker } from "./account-color-picker";
import { ACCOUNT_TYPE_OPTIONS } from "../constants/account-types";
import { useAccountForm } from "../hooks/use-account-form";
import type { Account } from "../types/account.types";
import { SAVING_LABEL } from "@/lib/ui-texts";

type AccountFormProps = { account?: Account; onClose: () => void };

function AccountForm({ account, onClose }: AccountFormProps) {
  const piggy = usePiggySettings();
  // The piggy bank stays out of the available money, so its switch is locked.
  const isPiggy = Boolean(account) && piggy.settings.piggyEnabled && piggy.settings.piggyAccountId === account?.id;
  const { form, isCard, onSubmit, submitError, isPending, isEditing } = useAccountForm({
    account,
    onSuccess: onClose,
  });
  const { errors } = form.formState;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <DialogHeader>
        <DialogTitle>{isEditing ? "Editar cuenta" : "Nueva cuenta"}</DialogTitle>
        <DialogDescription>
          Cuentas donde guardas tu dinero: efectivo, banco, tarjeta o billetera.
        </DialogDescription>
      </DialogHeader>

      <FormField label="Nombre" htmlFor="account-name" error={errors.name?.message}>
        <Input
          id="account-name"
          placeholder={ACCOUNT_FORM_TEXTS.namePlaceholder}
          autoFocus
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          {...form.register("name")}
        />
      </FormField>

      <FormField label="Tipo" htmlFor="account-type" error={errors.type?.message}>
        <Controller
          control={form.control}
          name="type"
          render={({ field }) => (
            <Select
              items={ACCOUNT_TYPE_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
            >
              <SelectTrigger id="account-type" className="w-full">
                <SelectValue placeholder="Elige un tipo" />
              </SelectTrigger>
              <SelectContent>
                {ACCOUNT_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </FormField>

      <FormField
        label={ACCOUNT_FORM_TEXTS.colorLabel}
        htmlFor="account-color"
        info={ACCOUNT_FORM_TEXTS.colorInfo}
      >
        <Controller
          control={form.control}
          name="color"
          render={({ field }) => (
            <AccountColorPicker value={field.value ?? DEFAULT_ACCOUNT_COLOR} onChange={field.onChange} />
          )}
        />
      </FormField>

      <FormField
        label={isCard ? "Deuda actual (S/)" : "Saldo inicial (S/)"}
        htmlFor="account-balance"
        error={errors.initialBalance?.message}
        info={isCard ? ACCOUNT_FORM_TEXTS.cardBalanceInfo : ACCOUNT_FORM_TEXTS.balanceInfo}
      >
        <Controller
          control={form.control}
          name="initialBalance"
          render={({ field }) => (
            <MoneyInput
              id="account-balance"
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={Boolean(errors.initialBalance)}
            />
          )}
        />
      </FormField>

      <Controller
        control={form.control}
        name="negative"
        render={({ field }) => (
          <NegativeBalanceCheckbox
            id="account-negative"
            label={isCard ? ACCOUNT_FORM_TEXTS.cardNegativeLabel : ACCOUNT_FORM_TEXTS.negativeLabel}
            checked={field.value === true}
            onCheckedChange={field.onChange}
          />
        )}
      />

      {!isCard && (
        <div className="flex items-start justify-between gap-4 rounded-2xl border border-border p-4">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-1">
              <Label htmlFor="account-include">{ACCOUNT_FORM_TEXTS.includeLabel}</Label>
              <InfoTip
                label={`Más información sobre ${ACCOUNT_FORM_TEXTS.includeLabel}`}
                text={ACCOUNT_FORM_TEXTS.includeInfo}
              />
            </div>
            {isPiggy && <p className="text-[13px] text-muted-foreground">{PIGGY_TEXTS.lockedInclude}</p>}
          </div>
          <Controller
            control={form.control}
            name="includeInAvailable"
            render={({ field }) => (
              <Switch
                id="account-include"
                checked={isPiggy ? false : field.value}
                disabled={isPiggy}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </div>
      )}

      {submitError && <ErrorMessage message={submitError} />}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? SAVING_LABEL : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  );
}

type AccountFormDialogProps = {
  open: boolean;
  account?: Account;
  onClose: () => void;
};

export function AccountFormDialog({ open, account, onClose }: AccountFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent sheet>
        {/* Mounted only while open, so the form always starts from fresh defaults. */}
        <AccountForm account={account} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
