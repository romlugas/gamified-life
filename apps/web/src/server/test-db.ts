import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { PrismaClient } from "../generated/prisma/client";
import { createPrismaClient } from "./db";

const WEB_DIR = path.resolve(import.meta.dirname, "../..");

export interface TestDatabase {
  url: string;
  db: PrismaClient;
  cleanup: () => Promise<void>;
}

/** Creates a migrated SQLite database in a temporary folder (real `prisma migrate deploy`). */
export function createTestDatabase(): TestDatabase {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gamified-life-test-"));
  const url = `file:${path.join(dir, "test.db")}`;
  execFileSync("npx", ["prisma", "migrate", "deploy"], {
    cwd: WEB_DIR,
    env: { ...process.env, DATABASE_URL: url },
    stdio: "pipe",
  });
  const db = createPrismaClient(url);
  return {
    url,
    db,
    cleanup: async () => {
      await db.$disconnect();
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}
