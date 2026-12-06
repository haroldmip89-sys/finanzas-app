"use client";

import { useSyncExternalStore } from "react";

import { BALANCE_VISIBILITY_STORAGE_KEY } from "../constants/balance-privacy";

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

function readHidden(): boolean {
  if (storageBlocked) return fallback;
  try {
    const stored = window.localStorage.getItem(BALANCE_VISIBILITY_STORAGE_KEY);
    if (stored !== null) return stored === "1";
  } catch {
    storageBlocked = true;
  }
  return fallback;
}

function toggleHidden(): void {
  const next = !readHidden();
  try {
    window.localStorage.setItem(BALANCE_VISIBILITY_STORAGE_KEY, next ? "1" : "0");
  } catch {
    // Not remembered between visits, but it still works while the page is open.
    storageBlocked = true;
    fallback = next;
  }
  listeners.forEach((listener) => listener());
}

/**
 * Whether the user chose to hide the balance. It is a per-device preference
 * (nothing is saved in the database) and the balance is visible by default.
 */
export function useBalanceVisibility() {
  const hidden = useSyncExternalStore(subscribe, readHidden, () => false);
  return { hidden, toggle: toggleHidden };
}
