import { describe, expect, it } from "vitest";

import { brandLocalization, clerkLocalization } from "./clerk-localization";

describe("brandLocalization", () => {
  it("replaces the application name in strings, objects and arrays", () => {
    const result = brandLocalization(
      { title: "Inicia sesión en {{applicationName}}", nested: { a: ["x {{applicationName}} y"] }, n: 3 },
      "Yupi!",
    );

    expect(result).toEqual({ title: "Inicia sesión en Yupi!", nested: { a: ["x Yupi! y"] }, n: 3 });
  });

  it("replaces every occurrence in a string", () => {
    expect(brandLocalization("{{applicationName}} y {{applicationName}}", "Yupi!")).toBe("Yupi! y Yupi!");
  });

  it("leaves other values and other tokens alone", () => {
    expect(brandLocalization(null, "Yupi!")).toBeNull();
    expect(brandLocalization(true, "Yupi!")).toBe(true);
    expect(brandLocalization("{{identifier}}", "Yupi!")).toBe("{{identifier}}");
  });
});

describe("clerkLocalization", () => {
  it("names the app Yupi! in the sign-in and sign-up screens", () => {
    const text = JSON.stringify(clerkLocalization);

    expect(text).toContain("Yupi!");
    expect(clerkLocalization.signIn?.start?.subtitle).toBe("para continuar con Yupi!");
    expect(clerkLocalization.signUp?.start?.subtitle).toBe("para continuar con Yupi!");
  });

  it("has no application name token left to fill with the dashboard name", () => {
    expect(JSON.stringify(clerkLocalization)).not.toContain("{{applicationName}}");
  });

  it("never shows the dashboard application name", () => {
    expect(JSON.stringify(clerkLocalization)).not.toContain("finanzas-app");
  });
});
