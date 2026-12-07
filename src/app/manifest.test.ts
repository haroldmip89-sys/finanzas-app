import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import manifest from "./manifest";

describe("web app manifest", () => {
  const data = manifest();

  it("makes the app installable and full screen", () => {
    expect(data.name).toBe("Yupi!");
    expect(data.short_name).toBe("Yupi");
    expect(data.display).toBe("standalone");
    expect(data.start_url).toBe("/dashboard");
    expect(data.scope).toBe("/");
    expect(data.lang).toBe("es-PE");
  });

  it("has colours for the splash and the system bar", () => {
    expect(data.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
    expect(data.background_color).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("lists icons that exist in public, with a maskable one", () => {
    const icons = data.icons ?? [];

    for (const icon of icons) {
      expect(existsSync(join(process.cwd(), "public", icon.src)), icon.src).toBe(true);
    }
    expect(icons.some((i) => i.sizes === "192x192")).toBe(true);
    expect(icons.some((i) => i.sizes === "512x512" && i.purpose === "any")).toBe(true);
    expect(icons.some((i) => i.purpose === "maskable")).toBe(true);
  });
});
