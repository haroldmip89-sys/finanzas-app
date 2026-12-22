"use client";

import { PiggyBank } from "lucide-react";
import { useState } from "react";

import { PiggyBankArt } from "@/components/shared/piggy-bank-art";
import { Button } from "@/components/ui/button";
import { useBalanceVisibility } from "@/hooks/use-balance-visibility";
import { MASKED_AMOUNT } from "@/lib/balance-privacy";
import { formatPen } from "@/lib/money";
import { useAccounts } from "@/modules/accounts/hooks/use-accounts";

import { PIGGY_TEXTS } from "../constants/piggy";
import { usePiggySettings } from "../hooks/use-piggy";
import { ReserveDialog } from "./reserve-dialog";

/** The piggy bank in Ahorros: its real balance and the "Reservar" button. Only when the function is on. */
export function PiggyAccountCard() {
  const { settings } = usePiggySettings();
  const accounts = useAccounts(false);
  const { hidden } = useBalanceVisibility();
  const [open, setOpen] = useState(false);

  const account = settings.piggyEnabled ? accounts.data?.find((a) => a.id === settings.piggyAccountId) : undefined;
  if (!account) return null;

  return (
    <section
      aria-label={PIGGY_TEXTS.title}
      className="fx-card flex items-center gap-4 rounded-3xl border border-border bg-gradient-to-br from-surface-pink-from to-surface-pink-to p-4 text-card-foreground"
    >
      <PiggyBankArt size={96} />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground">
          <PiggyBank aria-hidden="true" className="size-4" />
          {PIGGY_TEXTS.title} · <span className="truncate">{account.name}</span>
        </p>
        <p className="text-[28px] leading-8 font-extrabold tracking-tight break-words">
          {hidden ? MASKED_AMOUNT : formatPen(account.balanceCents)}
        </p>
        <Button type="button" onClick={() => setOpen(true)} className="fx-shine mt-1">
          {PIGGY_TEXTS.reserve}
        </Button>
      </div>
      <ReserveDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
