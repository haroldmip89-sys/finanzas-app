import "@testing-library/jest-dom/vitest";

import { cleanup, configure } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom has no canvas: tests that create a budget must not run the real confetti.
vi.mock("@/lib/confetti", () => ({ celebrate: vi.fn() }));

// findBy*/waitFor wait 1 s by default, which is not enough when the whole suite runs in parallel.
configure({ asyncUtilTimeout: 5000 });

// Vitest runs without globals, so RTL does not auto-clean the DOM.
afterEach(() => {
  cleanup();
});
