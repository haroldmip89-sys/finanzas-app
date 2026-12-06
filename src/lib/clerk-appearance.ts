import { shadcn } from "@clerk/ui/themes";

/**
 * Look of Clerk's screens. The phone numbers section of "Detalles de cuenta" is
 * hidden: Clerk does not support phone numbers in Peru, so it only confuses.
 * (Turning phone off in the Clerk dashboard also removes it for good.)
 */
export const CLERK_APPEARANCE = {
  theme: shadcn,
  elements: {
    profileSection__phoneNumbers: { display: "none" },
  },
};
