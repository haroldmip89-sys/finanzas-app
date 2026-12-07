import { CONFETTI_COLORS } from "./brand-colors";

const PARTICLE_COUNT = 90;
const SPREAD_DEGREES = 70;
const ORIGIN_Y = 0.7;

/**
 * A short burst of confetti to celebrate something the user achieved. It is
 * loaded only when needed, does nothing for people who ask for less motion
 * and never fails the action that triggered it.
 */
export async function celebrate(): Promise<void> {
  try {
    const { default: confetti } = await import("canvas-confetti");
    await confetti({
      particleCount: PARTICLE_COUNT,
      spread: SPREAD_DEGREES,
      origin: { y: ORIGIN_Y },
      colors: CONFETTI_COLORS,
      disableForReducedMotion: true,
    });
  } catch {
    // The celebration is a nicety: if it cannot run, nothing else changes.
  }
}
