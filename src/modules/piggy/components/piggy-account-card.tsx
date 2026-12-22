"use client";

import { useState } from "react";

import { ActionsMenu, type ResourceAction } from "@/components/shared/actions-menu";
import { PiggyBankArt } from "@/components/shared/piggy-bank-art";
import { Button } from "@/components/ui/button";
import { useBalanceVisibility } from "@/hooks/use-balance-visibility";
import { MASKED_AMOUNT } from "@/lib/balance-privacy";
import { formatPen } from "@/lib/money";
import { ACCOUNT_TYPE_META } from "@/modules/accounts/constants/account-types";
import { useAccounts } from "@/modules/accounts/hooks/use-accounts";
import type { AccountWithBalance } from "@/modules/accounts/types/account.types";

import { PIGGY_TEXTS } from "../constants/piggy";
import { usePiggySettings } from "../hooks/use-piggy";
import { ReserveDialog } from "./reserve-dialog";

type PiggyAccountCardProps = {
  onEdit: (account: AccountWithBalance) => void;
  onCalibrate: (account: AccountWithBalance) => void;
};

/**
 * The piggy bank in Ahorros → Cuentas, in place of the ordinary card of its account: gold, with
 * the label "Alcancía" floating on the border, the name and type of the account, its real
 * balance and the "Reservar" button. It cannot be archived or deleted while it is the piggy bank.
 */
export function PiggyAccountCard({ onEdit, onCalibrate }: PiggyAccountCardProps) {
  const { settings } = usePiggySettings();
  const accounts = useAccounts(false);
  const { hidden } = useBalanceVisibility();
  const [open, setOpen] = useState(false);

  const account = settings.piggyEnabled ? accounts.data?.find((a) => a.id === settings.piggyAccountId) : undefined;
  if (!account) return null;

  const meta = ACCOUNT_TYPE_META[account.type];
  const actions: ResourceAction[] = [
    { label: "Editar", onSelect: () => onEdit(account) },
    { label: "Calibrar saldo", onSelect: () => onCalibrate(account) },
  ];

  return (
    <section
      aria-label={PIGGY_TEXTS.title}
      className="fx-card fx-card-gold relative mt-3 flex items-center gap-3 rounded-3xl border border-gold/40 bg-gradient-to-br from-surface-gold-from to-surface-gold-to p-4 pr-2 text-card-foreground"
    >
      {/* The label floats over the top border. */}
      <span className="absolute -top-3 left-5 z-10 rounded-full bg-gold px-3 py-0.5 text-xs font-bold tracking-wide text-gold-foreground shadow-sm">
        {PIGGY_TEXTS.badge}
      </span>
      <PiggyBankArt size={72} />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="truncate text-[15px] font-semibold">{account.name}</p>
        <p className="truncate text-[13px] text-muted-foreground">{meta.label}</p>
        <p className="text-[26px] leading-8 font-extrabold tracking-tight break-words">
          {hidden ? MASKED_AMOUNT : formatPen(account.balanceCents)}
        </p>
        <Button type="button" onClick={() => setOpen(true)} className="fx-shine mt-1">
          {PIGGY_TEXTS.reserve}
        </Button>
      </div>
      <ActionsMenu actions={actions} label={`Acciones de ${account.name}`} />
      <ReserveDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
