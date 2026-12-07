import type { MascotPose } from "@/lib/mascot-poses";

/** A question with its answer and the pose of the pig that goes with it. */
export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  pose: MascotPose;
};
