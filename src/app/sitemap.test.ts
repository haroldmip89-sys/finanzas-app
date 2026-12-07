import { describe, expect, it } from "vitest";

import sitemap from "./sitemap";

describe("sitemap", () => {
  it("lists the home page and the two public legal pages", () => {
    const urls = sitemap().map((entry) => entry.url);

    expect(urls.some((u) => u.endsWith("/privacy"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/terms"))).toBe(true);
    expect(urls).toHaveLength(3);
  });
});
