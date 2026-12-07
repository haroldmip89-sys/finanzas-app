import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useInstallPrompt } from "./use-install-prompt";

function mockEnvironment({ standalone = false, userAgent = "Mozilla/5.0 (Linux; Android 14)" } = {}) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: standalone && query.includes("standalone"),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
  vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(userAgent);
}

function installEvent(outcome: "accepted" | "dismissed" = "accepted") {
  const event = new Event("beforeinstallprompt", { cancelable: true }) as Event & {
    prompt: ReturnType<typeof vi.fn>;
    userChoice: Promise<{ outcome: string }>;
  };
  event.prompt = vi.fn().mockResolvedValue(undefined);
  event.userChoice = Promise.resolve({ outcome });
  return event;
}

describe("useInstallPrompt", () => {
  beforeEach(() => mockEnvironment());
  afterEach(() => vi.restoreAllMocks());

  it("is unavailable until the browser says it can install", () => {
    const { result } = renderHook(() => useInstallPrompt());

    expect(result.current.status).toBe("unavailable");
  });

  it("becomes promptable when the browser offers to install, and holds back its own banner", () => {
    const { result } = renderHook(() => useInstallPrompt());
    const event = installEvent();

    act(() => {
      window.dispatchEvent(event);
    });

    expect(result.current.status).toBe("promptable");
    expect(event.defaultPrevented).toBe(true);
  });

  it("launches the prompt once and is installed when the person accepts", async () => {
    const { result } = renderHook(() => useInstallPrompt());
    const event = installEvent("accepted");
    act(() => {
      window.dispatchEvent(event);
    });

    await act(async () => {
      await result.current.install();
      await result.current.install();
    });

    expect(event.prompt).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("installed");
  });

  it("goes back to unavailable when the person dismisses the prompt", async () => {
    const { result } = renderHook(() => useInstallPrompt());
    act(() => {
      window.dispatchEvent(installEvent("dismissed"));
    });

    await act(async () => {
      await result.current.install();
    });

    expect(result.current.status).toBe("unavailable");
  });

  it("knows when the app is already installed", () => {
    mockEnvironment({ standalone: true });
    const { result } = renderHook(() => useInstallPrompt());

    expect(result.current.status).toBe("installed");
  });

  it("is installed when the browser announces it", () => {
    const { result } = renderHook(() => useInstallPrompt());

    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });

    expect(result.current.status).toBe("installed");
  });

  it("explains the steps on an iPhone, which has no install prompt", () => {
    mockEnvironment({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" });
    const { result } = renderHook(() => useInstallPrompt());

    expect(result.current.status).toBe("ios");
  });
});
