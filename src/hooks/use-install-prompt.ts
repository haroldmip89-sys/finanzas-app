"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/** The browser event that lets the page ask to install the app (Chrome and Android). It is not in TypeScript's DOM types. */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallStatus =
  /** Not known yet (before the browser is read) or the browser cannot install the app. */
  | "unavailable"
  /** The browser can ask to install: the button works. */
  | "promptable"
  /** iPhone and iPad: there is no prompt, the person adds it from the Share menu. */
  | "ios"
  /** Already running as an installed app. */
  | "installed";

const STANDALONE_QUERY = "(display-mode: standalone)";
const IOS_PATTERN = /iphone|ipad|ipod/i;

function readEnvironment(): InstallStatus {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (iosStandalone || window.matchMedia?.(STANDALONE_QUERY).matches === true) return "installed";
  return IOS_PATTERN.test(navigator.userAgent) ? "ios" : "unavailable";
}

// The device does not change while the page is open: nothing to subscribe to.
function subscribeToNothing(): () => void {
  return () => {};
}

type Flow = "idle" | "promptable" | "installed";

/**
 * Whether Yupi! can be installed on this device and how: it keeps the browser's
 * install prompt to launch it when the person taps "Instalar".
 */
export function useInstallPrompt() {
  // What the device says (already installed, iPhone); the server renders "unavailable".
  const environment = useSyncExternalStore(subscribeToNothing, readEnvironment, () => "unavailable" as InstallStatus);
  const [flow, setFlow] = useState<Flow>("idle");
  const promptEvent = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      // The browser would show its own banner; the app offers the button instead.
      event.preventDefault();
      promptEvent.current = event as BeforeInstallPromptEvent;
      setFlow("promptable");
    };
    const onInstalled = () => {
      promptEvent.current = null;
      setFlow("installed");
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    const event = promptEvent.current;
    if (!event) return;
    // A prompt can only be used once.
    promptEvent.current = null;
    await event.prompt();
    const { outcome } = await event.userChoice;
    setFlow(outcome === "accepted" ? "installed" : "idle");
  }, []);

  let status: InstallStatus = environment;
  if (environment === "installed" || flow === "installed") status = "installed";
  else if (flow === "promptable") status = "promptable";

  return { status, install };
}
