import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import packageJson from "../../../../package.json";
import { createTestDatabase, type TestDatabase } from "../../../server/test-db";
import { GET } from "./route";

const globalForDb = globalThis as unknown as {
  __gamifiedLifeDb?: { $disconnect(): Promise<void> };
};
const savedUrl = process.env.DATABASE_URL;
let t: TestDatabase | undefined;

async function resetSingleton() {
  await globalForDb.__gamifiedLifeDb?.$disconnect();
  delete globalForDb.__gamifiedLifeDb;
}

beforeEach(resetSingleton);
afterEach(async () => {
  await resetSingleton();
  await t?.cleanup();
  t = undefined;
  if (savedUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = savedUrl;
});

describe("GET /api/health", () => {
  it("returns ok and the package version when the database answers", async () => {
    t = createTestDatabase();
    process.env.DATABASE_URL = t.url;

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok", version: packageJson.version });
  });

  it("returns 503 without detail when the database cannot be opened", async () => {
    // A database "inside" a regular file can never be created.
    const blocker = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "gl-health-")), "blocker");
    fs.writeFileSync(blocker, "");
    process.env.DATABASE_URL = `file:${blocker}/sub/gamified-life.db`;

    const response = await GET();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: "error" });
  });
});
