"use client";

import { useState } from "react";

import { ActionsMenu, type ResourceAction } from "@/components/shared/actions-menu";
import { Mascot } from "@/components/shared/mascot";
import { PiggyBankArt } from "@/components/shared/piggy-bank-art";
import { Button } from "@/components/ui/button";
import { useBalanceVisibility } from "@/hooks/use-balance-visibility";
import { MASKED_AMOUNT } from "@/lib/balance-privacy";
import { formatPen } from "@/lib/money";
import { ACCOUNT_TYPE_META } from "@/modules/accounts/constants/account-types";
import { useAccounts } from "@/modules/accounts/hooks/use-accounts";
import type { AccountWithBalance } from "@/modules/accounts/types/account.types";
import { computeAvailableMoney } from "@/modules/available-money/available-money";

import { KIND_TEXTS, PIGGY_TEXTS } from "../constants/piggy";
import { usePiggyOverview, usePiggySettings, useVirtualBalance } from "../hooks/use-piggy";
import { PiggyMovementsDialog } from "./piggy-movements-dialog";
import { ReserveDialog, type ReserveDialogMode } from "./reserve-dialog";

const CARD_CLASS =
  "fx-card fx-card-gold relative mt-3 flex items-center gap-3 rounded-3xl border border-gold/40 bg-gradient-to-br from-surface-gold-from to-surface-gold-to p-4 pr-2 text-card-foreground";

/** The label that floats over the top border of the gold card. */
function FloatingLabel() {
  return (
    <span className="absolute -top-3 left-5 z-10 rounded-full bg-gold px-3 py-0.5 text-xs font-bold tracking-wide text-gold-foreground shadow-sm">
      {PIGGY_TEXTS.badge}
    </span>
  );
}

/** "En metas" and "Libre": only when goals hold something from the piggy bank. */
function GoalsLines() {
  const { overview } = usePiggyOverview();
  const { hidden } = useBalanceVisibility();
  if (!overview || overview.assignedCents <= 0) return null;
  const show = (cents: number) => (hidden ? MASKED_AMOUNT : formatPen(Math.max(cents, 0)));

  return (
    <>
      <dl className="flex flex-wrap gap-x-4 gap-y-0.5 text-[13px]">
        <div className="flex gap-1">
          <dt className="text-muted-foreground">{KIND_TEXTS.inGoals}</dt>
          <dd className="font-semibold">{show(overview.assignedCents)}</dd>
        </div>
        <div className="flex gap-1">
          <dt className="text-muted-foreground">{KIND_TEXTS.free}</dt>
          <dd className="font-semibold">{show(overview.freeCents)}</dd>
        </div>
      </dl>
      {overview.freeCents < 0 && (
        <p role="note" className="flex items-center gap-2 rounded-xl bg-background/60 p-2 text-[13px]">
          <Mascot pose="worried" size={32} />
          {KIND_TEXTS.overAssigned}
        </p>
      )}
    </>
  );
}

type PiggyAccountCardProps = {
  onEdit: (account: AccountWithBalance) => void;
  onCalibrate: (account: AccountWithBalance) => void;
};

/** The account that is the piggy bank, in place of its ordinary card. */
function AccountPiggyCard({ accountId, onEdit, onCalibrate }: PiggyAccountCardProps & { accountId: string | null }) {
  const accounts = useAccounts(false);
  const { hidden } = useBalanceVisibility();
  const [open, setOpen] = useState(false);

  const account = accounts.data?.find((a) => a.id === accountId);
  if (!account) return null;

  const meta = ACCOUNT_TYPE_META[account.type];
  const actions: ResourceAction[] = [
    { label: "Editar", onSelect: () => onEdit(account) },
    { label: "Calibrar saldo", onSelect: () => onCalibrate(account) },
  ];

  return (
    <section aria-label={PIGGY_TEXTS.title} className={CARD_CLASS}>
      <FloatingLabel />
      <PiggyBankArt size={72} />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="truncate text-[15px] font-semibold">{account.name}</p>
        <p className="truncate text-[13px] text-muted-foreground">{meta.label}</p>
        <p className="text-[26px] leading-8 font-extrabold tracking-tight break-words">
          {hidden ? MASKED_AMOUNT : formatPen(account.balanceCents)}
        </p>
        <GoalsLines />
        <div className="mt-1 flex justify-center">
          <Button type="button" onClick={() => setOpen(true)} className="fx-shine">
            {PIGGY_TEXTS.reserve}
          </Button>
        </div>
      </div>
      <ActionsMenu actions={actions} label={`Acciones de ${account.name}`} />
      <ReserveDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}

/** The virtual piggy bank: no account, only what is set apart, with Reservar and Liberar. */
function VirtualPiggyCard() {
  const accounts = useAccounts(false);
  const balance = useVirtualBalance();
  const { hidden } = useBalanceVisibility();
  const [mode, setMode] = useState<ReserveDialogMode | null>(null);
  const [showMovements, setShowMovements] = useState(false);

  // What is set apart is more than the money that is left in the accounts: worth a note.
  const money = accounts.data ? computeAvailableMoney(accounts.data, new Date(), balance) : null;
  const overLiquid = money !== null && balance > money.liquidCents - money.reservedCents;

  return (
    <section aria-label={PIGGY_TEXTS.title} className={CARD_CLASS}>
      <FloatingLabel />
      <div className="min-w-0 flex-1 space-y-2">
        {/* The body of the card opens the movements; the buttons below stay apart from it. */}
        <button
          type="button"
          aria-label={KIND_TEXTS.seeMovements}
          onClick={() => setShowMovements(true)}
          className="-m-1 flex w-full min-w-0 items-center gap-3 rounded-2xl p-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PiggyBankArt size={72} />
          <span className="block min-w-0 flex-1 space-y-0.5">
            <span className="block truncate text-[15px] font-semibold">{KIND_TEXTS.virtualOn}</span>
            <span className="block truncate text-[13px] text-muted-foreground">{KIND_TEXTS.inPiggy}</span>
            <span className="block text-[26px] leading-8 font-extrabold tracking-tight break-words">
              {hidden ? MASKED_AMOUNT : formatPen(balance)}
            </span>
          </span>
        </button>
        <GoalsLines />
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" onClick={() => setMode("reserve")} className="fx-shine">
            {PIGGY_TEXTS.reserve}
          </Button>
          <Button type="button" variant="outline" onClick={() => setMode("release")} disabled={balance <= 0}>
            {KIND_TEXTS.release}
          </Button>
        </div>
        {overLiquid && (
          <p role="note" className="mt-2 flex items-center gap-2 rounded-xl bg-background/60 p-2 text-[13px]">
            <Mascot pose="worried" size={32} />
            {KIND_TEXTS.overLiquid}
          </p>
        )}
      </div>
      {mode && <ReserveDialog open mode={mode} onClose={() => setMode(null)} />}
      <PiggyMovementsDialog open={showMovements} onClose={() => setShowMovements(false)} />
    </section>
  );
}

/**
 * The piggy bank in Ahorros → Cuentas, gold, with the label "Alcancía" floating on the border:
 * the card of its account (name, type, real balance) or the virtual one (what is set apart).
 */
export function PiggyAccountCard(props: PiggyAccountCardProps) {
  const { settings } = usePiggySettings();

  if (!settings.piggyEnabled) return null;
  if (settings.piggyKind === "virtual") return <VirtualPiggyCard />;
  return <AccountPiggyCard accountId={settings.piggyAccountId} {...props} />;
}
