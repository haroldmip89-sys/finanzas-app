import { beforeEach, describe, expect, it, vi } from "vitest";

// The setup file mocks this module for every test; here the real one is under test.
vi.unmock("./confetti");

const confettiMock = vi.hoisted(() => vi.fn());
vi.mock("canvas-confetti", () => ({ default: confettiMock }));

import { CONFETTI_COLORS } from "./brand-colors";
import { celebrate } from "./confetti";

describe("celebrate", () => {
  beforeEach(() => {
    confettiMock.mockReset();
    confettiMock.mockResolvedValue(null);
  });

  it("fires one burst with the brand colours", async () => {
    await celebrate();

    expect(confettiMock).toHaveBeenCalledTimes(1);
    expect(confettiMock.mock.calls[0][0].colors).toEqual(CONFETTI_COLORS);
  });

  it("does nothing for people who ask for less motion", async () => {
    await celebrate();

    expect(confettiMock.mock.calls[0][0].disableForReducedMotion).toBe(true);
  });

  it("never fails the action that asked for it", async () => {
    confettiMock.mockRejectedValue(new Error("no canvas"));

    await expect(celebrate()).resolves.toBeUndefined();
  });
});
