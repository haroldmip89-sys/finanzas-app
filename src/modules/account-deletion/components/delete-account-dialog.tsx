"use client";

import { ErrorMessage } from "@/components/shared/error-message";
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

import { DELETE_ACCOUNT_TEXTS } from "../constants/account-deletion";
import { useDeleteAccount } from "../hooks/use-delete-account";

type DeleteAccountFormProps = { onClose: () => void };

function DeleteAccountForm({ onClose }: DeleteAccountFormProps) {
  const d = useDeleteAccount();

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (d.canConfirm) d.confirm();
      }}
    >
      <DialogHeader>
        <DialogTitle pose="worried">{DELETE_ACCOUNT_TEXTS.dialogTitle}</DialogTitle>
        <DialogDescription>{DELETE_ACCOUNT_TEXTS.dialogDescription}</DialogDescription>
      </DialogHeader>

      <div className="space-y-2">
        <Label htmlFor="delete-account-confirm">{DELETE_ACCOUNT_TEXTS.confirmLabel}</Label>
        <Input
          id="delete-account-confirm"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={d.typed}
          onChange={(event) => d.setTyped(event.target.value)}
        />
      </div>

      {d.error && <ErrorMessage message={d.error} />}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={d.isDeleting}>
          {DELETE_ACCOUNT_TEXTS.cancel}
        </Button>
        <Button type="submit" variant="destructive" disabled={!d.canConfirm}>
          {d.isDeleting ? DELETE_ACCOUNT_TEXTS.deleting : DELETE_ACCOUNT_TEXTS.confirmButton}
        </Button>
      </DialogFooter>
    </form>
  );
}

type DeleteAccountDialogProps = { open: boolean; onClose: () => void };

export function DeleteAccountDialog({ open, onClose }: DeleteAccountDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        {/* Mounted only while open, so the typed word never survives a close. */}
        <DeleteAccountForm onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
