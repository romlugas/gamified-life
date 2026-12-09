import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    // Each test file works on its own temporary SQLite file; migrations take a moment.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
