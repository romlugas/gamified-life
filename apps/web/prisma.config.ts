import { defineConfig } from "prisma/config";
import { resolveDatabaseUrl } from "./src/server/database-url";

// The Prisma CLI does not read .env files by itself (Prisma 7). Load the optional local one.
try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: environment variables and defaults are enough.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: resolveDatabaseUrl(),
  },
});
