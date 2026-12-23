import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const accountsMock = vi.fn();
const balanceMock = vi.fn();

vi.mock("@/modules/accounts/hooks/use-accounts", () => ({ useAccounts: () => accountsMock() }));
vi.mock("./use-piggy", () => ({ useVirtualBalance: () => balanceMock() }));

import { useVirtualOverLiquid } from "./use-virtual-over-liquid";

const cash = (balanceCents: number) => ({
  id: "a1",
  type: "cash",
  balanceCents,
  includeInAvailable: true,
  archivedAt: null,
});

describe("useVirtualOverLiquid", () => {
  beforeEach(() => vi.clearAllMocks());

  it("is false until the accounts are known", () => {
    accountsMock.mockReturnValue({ data: undefined });
    balanceMock.mockReturnValue(50_000);

    expect(renderHook(() => useVirtualOverLiquid()).result.current).toBe(false);
  });

  it("is false when the money set apart fits in the accounts", () => {
    accountsMock.mockReturnValue({ data: [cash(100_000)] });
    balanceMock.mockReturnValue(40_000);

    expect(renderHook(() => useVirtualOverLiquid()).result.current).toBe(false);
  });

  it("is true when more is set apart than the accounts hold", () => {
    accountsMock.mockReturnValue({ data: [cash(30_000)] });
    balanceMock.mockReturnValue(40_000);

    expect(renderHook(() => useVirtualOverLiquid()).result.current).toBe(true);
  });
});
