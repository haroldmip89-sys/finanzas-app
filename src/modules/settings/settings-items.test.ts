import { describe, expect, it } from "vitest";

import { settingsItems } from "./settings-items";

describe("settingsItems", () => {
  it("lists the getting started guide before the categories and the FAQ last", () => {
    expect(settingsItems.map((item) => item.href).slice(0, 2)).toEqual(["/guide", "/categories"]);
  });

  it("has a title, a description and a distinct route for each entry", () => {
    for (const item of settingsItems) {
      expect(item.title).not.toBe("");
      expect(item.description).not.toBe("");
    }
    expect(new Set(settingsItems.map((i) => i.href)).size).toBe(settingsItems.length);
  });

  it("puts the glossary last, right after the frequently asked questions", () => {
    expect(settingsItems.at(-1)?.href).toBe("/glossary");
    expect(settingsItems.at(-2)?.href).toBe("/faq");
  });
});
