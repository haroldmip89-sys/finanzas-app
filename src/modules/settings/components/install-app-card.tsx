"use client";

import { Download, Share } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useInstallPrompt } from "@/hooks/use-install-prompt";

import { INSTALL_APP_TEXTS } from "../constants/install-app";

/**
 * Settings entry to install the app. It asks to install where the browser
 * allows it, explains the steps on iPhone and is absent when the app is
 * already installed or cannot be installed.
 */
export function InstallAppCard() {
  const { status, install } = useInstallPrompt();

  if (status === "unavailable" || status === "installed") return null;

  const isIos = status === "ios";
  const Icon = isIos ? Share : Download;

  return (
    <section
      aria-label={INSTALL_APP_TEXTS.title}
      className="flex min-h-11 items-center gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-primary/12 text-primary dark:bg-primary/15">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[15px] font-semibold">{isIos ? INSTALL_APP_TEXTS.iosTitle : INSTALL_APP_TEXTS.title}</h2>
        <p className="text-[13px] text-muted-foreground">
          {isIos ? INSTALL_APP_TEXTS.iosSteps : INSTALL_APP_TEXTS.description}
        </p>
      </div>
      {!isIos && (
        <Button type="button" onClick={install}>
          {INSTALL_APP_TEXTS.button}
        </Button>
      )}
    </section>
  );
}
