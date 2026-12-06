import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BALANCE_VISIBILITY_STORAGE_KEY } from "../constants/balance-privacy";
import { useBalanceVisibility } from "./use-balance-visibility";

describe("useBalanceVisibility", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    // Leave the shared state visible for the next test.
    window.localStorage.clear();
  });

  it("shows the balance by default", () => {
    const { result } = renderHook(() => useBalanceVisibility());

    expect(result.current.hidden).toBe(false);
  });

  it("toggles and remembers the choice", () => {
    const { result } = renderHook(() => useBalanceVisibility());

    act(() => result.current.toggle());
    expect(result.current.hidden).toBe(true);
    expect(window.localStorage.getItem(BALANCE_VISIBILITY_STORAGE_KEY)).toBe("1");

    act(() => result.current.toggle());
    expect(result.current.hidden).toBe(false);
    expect(window.localStorage.getItem(BALANCE_VISIBILITY_STORAGE_KEY)).toBe("0");
  });

  it("starts hidden when the choice was saved before", () => {
    window.localStorage.setItem(BALANCE_VISIBILITY_STORAGE_KEY, "1");

    const { result } = renderHook(() => useBalanceVisibility());

    expect(result.current.hidden).toBe(true);
  });

  it("keeps two readers in sync", () => {
    const first = renderHook(() => useBalanceVisibility());
    const second = renderHook(() => useBalanceVisibility());

    act(() => first.result.current.toggle());

    expect(second.result.current.hidden).toBe(true);
  });

  it("still works while the page is open when storage is not available", async () => {
    // A fresh copy of the module: the blocked-storage state is kept at module level.
    vi.resetModules();
    const { useBalanceVisibility: useFresh } = await import("./use-balance-visibility");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { result } = renderHook(() => useFresh());

    act(() => result.current.toggle());
    expect(result.current.hidden).toBe(true);

    act(() => result.current.toggle());
    expect(result.current.hidden).toBe(false);
  });
});
