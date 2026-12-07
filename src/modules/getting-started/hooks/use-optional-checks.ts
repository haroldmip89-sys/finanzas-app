"use client";

import { useSyncExternalStore } from "react";

import { GET_STARTED_OPTIONAL_KEY } from "../constants/guide";
import type { GuideStepId } from "../steps";

const listeners = new Set<() => void>();
// Used only when localStorage is not available (private window, blocked site data).
let storageBlocked = false;
let fallback = "[]";

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The saved list as text, so React compares it by value and does not redraw for nothing. */
function readRaw(): string {
  if (storageBlocked) return fallback;
  try {
    return window.localStorage.getItem(GET_STARTED_OPTIONAL_KEY) ?? "[]";
  } catch {
    storageBlocked = true;
    return fallback;
  }
}

function parse(raw: string): GuideStepId[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? (value.filter((v) => typeof v === "string") as GuideStepId[]) : [];
  } catch {
    return [];
  }
}

function write(ids: GuideStepId[]): void {
  const raw = JSON.stringify(ids);
  try {
    window.localStorage.setItem(GET_STARTED_OPTIONAL_KEY, raw);
  } catch {
    // Not remembered between visits, but it still works while the page is open.
    storageBlocked = true;
    fallback = raw;
  }
  listeners.forEach((listener) => listener());
}

function toggle(id: GuideStepId): void {
  const current = parse(readRaw());
  write(current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
}

/**
 * The optional steps the person marked as done by hand. It is a choice of this
 * device (nothing goes to the database) and it never counts for the progress.
 */
export function useOptionalChecks() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]");
  const checked = new Set(parse(raw));
  return { isChecked: (id: GuideStepId) => checked.has(id), toggle };
}
