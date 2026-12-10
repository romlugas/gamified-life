// Runtime Prisma config for `prisma migrate deploy` inside the image (the app config is TypeScript).
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL || "file:/data/gamified-life.db" },
});
