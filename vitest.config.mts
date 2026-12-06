import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    // Many files boot an in-memory Postgres (PGlite) in parallel; give hooks room.
    hookTimeout: 30_000,
    // The first test of a file can take several seconds when the whole suite runs in parallel.
    testTimeout: 15_000,
    setupFiles: ["./vitest.setup.ts"],
  },
});
