import { Badge } from "@/components/ui/badge";
import { PIGGY_TEXTS } from "@/modules/piggy/constants/piggy";
import { ResourceCard, type ResourceAction } from "@/components/shared/resource-card";
import { MASKED_AMOUNT } from "@/lib/balance-privacy";
import { formatPen } from "@/lib/money";

import { isCreditAccount } from "../account-kind";
import { describeDebt } from "../card-summary";
import { accountColorStyle } from "@/lib/account-color-styles";
import { ACCOUNT_TYPE_META } from "../constants/account-types";
import type { AccountWithBalance } from "../types/account.types";

type AccountCardProps = {
  account: AccountWithBalance;
  /** Replaces every amount with asterisks. */
  hidden?: boolean;
  /** The account that holds the saving (the piggy bank). */
  isPiggy?: boolean;
  onEdit: (account: AccountWithBalance) => void;
  onCalibrate: (account: AccountWithBalance) => void;
  /** Pays the card: only used for credit cards. */
  onPay: (account: AccountWithBalance) => void;
  onToggleArchived: (account: AccountWithBalance) => void;
  onDelete: (account: AccountWithBalance) => void;
};

function DebtValue({ balanceCents, hidden }: { balanceCents: number; hidden: boolean }) {
  const debt = describeDebt(balanceCents);
  const amount = (cents: number) => (hidden ? MASKED_AMOUNT : formatPen(cents));
  if (debt.kind === "none") return <span className="text-muted-foreground">Sin deuda</span>;
  if (debt.kind === "credit") return <span className="text-income">A favor {amount(debt.cents)}</span>;
  return <span className="text-debt">Deuda {amount(debt.cents)}</span>;
}

export function AccountCard({
  account,
  hidden = false,
  isPiggy = false,
  onEdit,
  onCalibrate,
  onPay,
  onToggleArchived,
  onDelete,
}: AccountCardProps) {
  const meta = ACCOUNT_TYPE_META[account.type];
  const color = accountColorStyle(account.color);
  const archived = account.archivedAt !== null;
  const isCard = isCreditAccount(account.type);

  const actions: ResourceAction[] = [
    { label: "Editar", onSelect: () => onEdit(account) },
    // An archived account cannot be paid or calibrated.
    ...(archived || !isCard ? [] : [{ label: "Pagar tarjeta", onSelect: () => onPay(account) }]),
    ...(archived ? [] : [{ label: "Calibrar saldo", onSelect: () => onCalibrate(account) }]),
    {
      label: archived ? "Desarchivar" : "Archivar",
      onSelect: () => onToggleArchived(account),
    },
    { label: "Eliminar", onSelect: () => onDelete(account), destructive: true },
  ];

  return (
    <ResourceCard
      icon={meta.icon}
      iconClassName={`${color.bg} ${color.onBg}`}
      title={account.name}
      subtitle={
        isCard ? "Tarjeta de crédito" : `${meta.label} · Inicial ${hidden ? MASKED_AMOUNT : formatPen(account.initialBalanceCents)}`
      }
      value={
        isCard ? (
          <DebtValue balanceCents={account.balanceCents} hidden={hidden} />
        ) : hidden ? (
          MASKED_AMOUNT
        ) : (
          formatPen(account.balanceCents)
        )
      }
      badge={archived ? <Badge variant="secondary">Archivada</Badge> : isPiggy ? <Badge variant="secondary">{PIGGY_TEXTS.badge}</Badge> : undefined}
      archived={archived}
      actions={actions}
      menuLabel={`Acciones de ${account.name}`}
    />
  );
}
