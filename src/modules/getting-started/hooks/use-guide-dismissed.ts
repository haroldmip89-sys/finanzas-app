"use client";

import { useSyncExternalStore } from "react";

import { GET_STARTED_DISMISSED_KEY } from "../constants/guide";

const listeners = new Set<() => void>();
// Used only when localStorage is not available (private window, blocked site data).
let storageBlocked = false;
let fallback = false;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(): boolean {
  if (storageBlocked) return fallback;
  try {
    const stored = window.localStorage.getItem(GET_STARTED_DISMISSED_KEY);
    if (stored !== null) return stored === "1";
  } catch {
    storageBlocked = true;
  }
  return fallback;
}

function write(value: boolean): void {
  try {
    window.localStorage.setItem(GET_STARTED_DISMISSED_KEY, value ? "1" : "0");
  } catch {
    // Not remembered between visits, but it still works while the page is open.
    storageBlocked = true;
    fallback = value;
  }
  listeners.forEach((listener) => listener());
}

/** Shows the guide card in Inicio again: it comes back when the person opens the guide. */
export function showGuideCardAgain(): void {
  if (read()) write(false);
}

/** Whether the person hid the "Empieza aquí" card on this device (nothing is saved in the database). */
export function useGuideDismissed() {
  const dismissed = useSyncExternalStore(subscribe, read, () => false);
  return { dismissed, dismiss: () => write(true) };
}
