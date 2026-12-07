import { describe, expect, it } from "vitest";

import { settingsItems } from "./settings-items";

describe("settingsItems", () => {
  it("lists the weekly summary first, then the getting started guide, before the categories", () => {
    expect(settingsItems.map((item) => item.href).slice(0, 3)).toEqual(["/weekly", "/guide", "/categories"]);
  });

  it("has a title, a description and a distinct route for each entry", () => {
    for (const item of settingsItems) {
      expect(item.title).not.toBe("");
      expect(item.description).not.toBe("");
    }
    expect(new Set(settingsItems.map((i) => i.href)).size).toBe(settingsItems.length);
  });
});
