import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { SIDEBAR_HIDDEN_STORAGE_KEY } from "../constants/sidebar";
import { useSidebarVisibility } from "./use-sidebar-visibility";

describe("useSidebarVisibility", () => {
  beforeEach(() => window.localStorage.clear());

  it("shows the sidebar by default", () => {
    const { result } = renderHook(() => useSidebarVisibility());
    expect(result.current.hidden).toBe(false);
  });

  it("toggles and remembers the choice", () => {
    const { result } = renderHook(() => useSidebarVisibility());

    act(() => result.current.toggle());
    expect(result.current.hidden).toBe(true);
    expect(window.localStorage.getItem(SIDEBAR_HIDDEN_STORAGE_KEY)).toBe("1");

    act(() => result.current.toggle());
    expect(result.current.hidden).toBe(false);
  });
});
