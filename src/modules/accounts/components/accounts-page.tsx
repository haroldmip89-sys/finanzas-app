"use client";

import { Plus } from "lucide-react";

import { BalanceVisibilityToggle } from "@/components/shared/balance-visibility-toggle";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorMessage } from "@/components/shared/error-message";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useBalanceVisibility } from "@/hooks/use-balance-visibility";

import { PiggyAccountCard } from "@/modules/piggy/components/piggy-account-card";
import { usePiggySettings } from "@/modules/piggy/hooks/use-piggy";
import { useQuickAdd } from "@/modules/quick-add/hooks/use-quick-add";

import { useAccountsManager } from "../hooks/use-accounts-manager";
import type { AccountWithBalance } from "../types/account.types";
import { AccountCard } from "./account-card";
import { AccountFormDialog } from "./account-form-dialog";
import { AccountsHelp } from "./accounts-help";
import { AccountsSummary } from "./accounts-summary";

export function AccountsPage() {
  const m = useAccountsManager();
  const quickAdd = useQuickAdd();
  const { hidden, toggle } = useBalanceVisibility();
  const piggy = usePiggySettings();

  // The piggy bank has its own gold card, so it does not repeat among the ordinary ones.
  const piggyId = piggy.settings.piggyEnabled ? piggy.settings.piggyAccountId : null;
  const regularAccounts = m.regularAccounts.filter((a) => a.id !== piggyId);

  const createButton = (
    <Button onClick={m.openCreate} className="fx-shine w-full sm:w-auto">
      <Plus data-icon="inline-start" />
      Nueva cuenta
    </Button>
  );

  const renderCard = (account: AccountWithBalance) => (
    <AccountCard
      key={account.id}
      account={account}
      hidden={hidden}
      onEdit={m.openEdit}
      onCalibrate={(a) => quickAdd.open("calibrate", { accountId: a.id })}
      onPay={(a) => quickAdd.open("pay-card", { accountId: a.id })}
      onToggleArchived={m.toggleArchived}
      onDelete={m.askDelete}
    />
  );

  return (
    <div className="space-y-6">
      <PageHeader
        pose="happy"
        title="Cuentas"
        description="Dónde guardas tu dinero."
        action={createButton}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Switch
            id="show-archived-accounts"
            checked={m.showArchived}
            onCheckedChange={m.setShowArchived}
          />
          <Label htmlFor="show-archived-accounts">Mostrar archivadas</Label>
        </div>
        <BalanceVisibilityToggle hidden={hidden} onToggle={toggle} className="-my-2" />
      </div>

      {m.archiveError && <ErrorMessage message={m.archiveError} />}

      {m.isLoading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[74px] rounded-xl" />
          ))}
        </div>
      ) : m.loadError ? (
        <ErrorMessage message={m.loadError} onRetry={m.reload} />
      ) : m.accounts.length === 0 ? (
        <EmptyState
          title="Aún no tienes cuentas"
          description="Crea tu primera cuenta para empezar a registrar movimientos."
          action={createButton}
        />
      ) : (
        <div className="space-y-6">
          <PiggyAccountCard
            onEdit={m.openEdit}
            onCalibrate={(a) => quickAdd.open("calibrate", { accountId: a.id })}
          />

          <AccountsSummary
            liquidCents={m.liquidCents}
            debtCents={m.debtCents}
            hasCards={m.hasActiveCards}
            hidden={hidden}
            cardSpending={m.cardSpending}
          />

          {regularAccounts.length > 0 && (
            <section aria-labelledby="accounts-heading" className="space-y-3">
              <h2 id="accounts-heading" className="text-lg font-semibold">
                Cuentas
              </h2>
              <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {regularAccounts.map((account) => renderCard(account))}
              </ul>
            </section>
          )}

          {m.cardAccounts.length > 0 && (
            <section aria-labelledby="cards-heading" className="space-y-3">
              <h2 id="cards-heading" className="text-lg font-semibold">
                Tarjetas de crédito
              </h2>
              <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {m.cardAccounts.map((account) => renderCard(account))}
              </ul>
            </section>
          )}
        </div>
      )}

      {!m.isLoading && !m.loadError && <AccountsHelp />}

      <AccountFormDialog
        open={m.formState.mode !== "closed"}
        account={m.formState.mode === "edit" ? m.formState.account : undefined}
        onClose={m.closeForm}
      />

      <ConfirmDialog
        open={m.confirm !== null}
        onOpenChange={(open) => !open && m.cancelConfirm()}
        title="Eliminar cuenta"
        description={`Se eliminará "${m.confirm?.account.name ?? ""}". Esta acción no se puede deshacer. Si tiene transacciones, archívala en su lugar.`}
        confirmLabel="Eliminar"
        destructive
        pending={m.isDeleting}
        error={m.deleteError}
        onConfirm={m.confirmDelete}
      />
    </div>
  );
}
