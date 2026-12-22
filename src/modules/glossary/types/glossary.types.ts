import type { MascotPose } from "@/lib/mascot-poses";

/** A term with its explanation and the pose of the pig that goes with it. */
export type GlossaryItem = {
  id: string;
  term: string;
  definition: string;
  pose: MascotPose;
};
