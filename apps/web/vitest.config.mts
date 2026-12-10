import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    // Each test file works on its own temporary SQLite file; migrations take a moment.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
