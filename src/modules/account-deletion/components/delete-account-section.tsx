"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import { DELETE_ACCOUNT_TEXTS } from "../constants/account-deletion";
import { DeleteAccountDialog } from "./delete-account-dialog";

/** "Zona de peligro" at the end of Ajustes, with the button that opens the confirmation. */
export function DeleteAccountSection() {
  const [open, setOpen] = useState(false);

  return (
    <section
      aria-labelledby="danger-zone"
      className="space-y-3 rounded-2xl border border-destructive/50 bg-card p-4 text-card-foreground"
    >
      <div className="space-y-1">
        <h2 id="danger-zone" className="text-[17px] font-semibold text-destructive">
          {DELETE_ACCOUNT_TEXTS.sectionTitle}
        </h2>
        <p className="text-sm text-muted-foreground">{DELETE_ACCOUNT_TEXTS.sectionDescription}</p>
      </div>
      <Button type="button" variant="destructive" onClick={() => setOpen(true)} className="w-full sm:w-auto">
        <Trash2 data-icon="inline-start" />
        {DELETE_ACCOUNT_TEXTS.openButton}
      </Button>
      <DeleteAccountDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
