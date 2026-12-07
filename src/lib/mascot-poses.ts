export type MascotPose = "happy" | "celebrating" | "thinking" | "worried" | "sleeping" | "rich" | "cool";

export const MASCOT_POSES: readonly MascotPose[] = [
  "happy",
  "celebrating",
  "thinking",
  "worried",
  "sleeping",
  "rich",
  "cool",
];

export function isMascotPose(value: string): value is MascotPose {
  return (MASCOT_POSES as readonly string[]).includes(value);
}
