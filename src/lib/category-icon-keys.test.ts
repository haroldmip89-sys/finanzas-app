import { describe, expect, it } from "vitest";

import { CATEGORY_ICONS } from "@/components/shared/category-icon";

import { CATEGORY_ICON_KEYS } from "./category-icon-keys";

describe("category icons", () => {
  it("offers a wide set with no repeated key", () => {
    expect(CATEGORY_ICON_KEYS.length).toBeGreaterThanOrEqual(40);
    expect(new Set(CATEGORY_ICON_KEYS).size).toBe(CATEGORY_ICON_KEYS.length);
  });

  it("has a drawing for every key", () => {
    for (const key of CATEGORY_ICON_KEYS) expect(CATEGORY_ICONS[key], key).toBeDefined();
  });
});
