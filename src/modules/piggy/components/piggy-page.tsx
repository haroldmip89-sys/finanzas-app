"use client";

import { AccountPicker } from "@/components/shared/account-picker";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorMessage } from "@/components/shared/error-message";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { PiggyBankArt } from "@/components/shared/piggy-bank-art";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { formatPen } from "@/lib/money";
import { SAVING_LABEL } from "@/lib/ui-texts";

import { PIGGY_TEXTS } from "../constants/piggy";
import { usePiggyForm } from "../hooks/use-piggy-form";
import { usePiggySettings } from "../hooks/use-piggy";
import type { PiggySettings } from "../schemas/piggy.schema";

function SwitchRow({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-card p-4">
      <div className="min-w-0 space-y-1">
        <Label htmlFor={id}>{label}</Label>
        <p className="text-[13px] text-muted-foreground">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function PiggyForm({ saved }: { saved: PiggySettings }) {
  const p = usePiggyForm(saved);

  return (
    <form
      noValidate
      className="max-w-xl space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        p.submit();
      }}
    >
      <SwitchRow
        id="piggy-enabled"
        label={PIGGY_TEXTS.piggySwitch}
        hint={PIGGY_TEXTS.piggySwitchHint}
        checked={p.piggyEnabled}
        onChange={p.setPiggyEnabled}
      />

      {p.piggyEnabled &&
        (p.isLoadingAccounts ? (
          <Skeleton className="h-24 rounded-2xl" />
        ) : p.eligible.length === 0 ? (
          <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">{PIGGY_TEXTS.noEligible}</p>
        ) : (
          <FormField label={PIGGY_TEXTS.accountLabel} htmlFor="piggy-account" hint={PIGGY_TEXTS.accountHint}>
            <AccountPicker label={PIGGY_TEXTS.accountLabel} value={p.accountId} options={p.eligible} onChange={p.setAccountId} />
            {p.chosenBalanceCents !== null && (
              <p className="mt-2 text-[13px] text-muted-foreground">
                {PIGGY_TEXTS.balanceLabel}: {formatPen(p.chosenBalanceCents)}
              </p>
            )}
          </FormField>
        ))}

      <SwitchRow
        id="closing-enabled"
        label={PIGGY_TEXTS.closingSwitch}
        hint={PIGGY_TEXTS.closingSwitchHint}
        checked={p.closingEnabled}
        onChange={p.setClosingEnabled}
      />

      {p.submitError && <ErrorMessage message={p.submitError} />}

      <Button type="submit" disabled={!p.canSave} className="w-full sm:w-auto">
        {p.isPending ? SAVING_LABEL : PIGGY_TEXTS.save}
      </Button>

      <ConfirmDialog
        open={p.confirmingChange}
        onOpenChange={(open) => !open && p.cancelChange()}
        title={PIGGY_TEXTS.changeTitle}
        description={PIGGY_TEXTS.changeDescription}
        confirmLabel={PIGGY_TEXTS.changeConfirm}
        pending={p.isPending}
        onConfirm={p.confirmChange}
      />
    </form>
  );
}

/** Ajustes → Alcancía: the two switches and the account that holds the saving. */
export function PiggyPage() {
  const piggy = usePiggySettings();

  return (
    <div className="space-y-6">
      <PageHeader pose="rich" title={PIGGY_TEXTS.title} description={PIGGY_TEXTS.description} />

      <div className="fx-card flex max-w-xl items-center justify-center rounded-3xl border border-border bg-gradient-to-br from-surface-pink-from to-surface-pink-to p-4">
        <PiggyBankArt size={180} />
      </div>

      {piggy.isError ? (
        <ErrorMessage message={PIGGY_TEXTS.loadError} onRetry={piggy.refetch} />
      ) : !piggy.isLoaded ? (
        <div className="max-w-xl space-y-4">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      ) : (
        <PiggyForm saved={piggy.settings} />
      )}
    </div>
  );
}
