"use client";

import { useSyncExternalStore } from "react";

import { SIDEBAR_HIDDEN_STORAGE_KEY } from "../constants/sidebar";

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
    const stored = window.localStorage.getItem(SIDEBAR_HIDDEN_STORAGE_KEY);
    if (stored !== null) return stored === "1";
  } catch {
    storageBlocked = true;
  }
  return fallback;
}

function toggleHidden(): void {
  const next = !readHidden();
  try {
    window.localStorage.setItem(SIDEBAR_HIDDEN_STORAGE_KEY, next ? "1" : "0");
  } catch {
    storageBlocked = true;
    fallback = next;
  }
  listeners.forEach((listener) => listener());
}

/** Whether the desktop sidebar is hidden. Per-device preference; visible by default. */
export function useSidebarVisibility() {
  const hidden = useSyncExternalStore(subscribe, readHidden, () => false);
  return { hidden, toggle: toggleHidden };
}
