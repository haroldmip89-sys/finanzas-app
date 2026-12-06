import { describe, expect, it } from "vitest";

import { CLERK_APPEARANCE } from "./clerk-appearance";

describe("CLERK_APPEARANCE", () => {
  it("hides the phone numbers section of the account details", () => {
    expect(CLERK_APPEARANCE.elements.profileSection__phoneNumbers).toEqual({ display: "none" });
  });

  it("keeps the shadcn theme", () => {
    expect(CLERK_APPEARANCE.theme).toBeDefined();
  });
});
