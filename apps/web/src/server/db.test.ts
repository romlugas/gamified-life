import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDatabase, type TestDatabase } from "./test-db";

let t: TestDatabase;

beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});

describe("createPrismaClient", () => {
  it("enables WAL, busy_timeout and foreign keys", async () => {
    const [journal] = await t.db.$queryRawUnsafe<{ journal_mode: string }[]>("PRAGMA journal_mode");
    const [timeout] = await t.db.$queryRawUnsafe<{ timeout: bigint }[]>("PRAGMA busy_timeout");
    const [fk] = await t.db.$queryRawUnsafe<{ foreign_keys: bigint }[]>("PRAGMA foreign_keys");
    expect(journal.journal_mode).toBe("wal");
    expect(Number(timeout.timeout)).toBe(5000);
    expect(Number(fk.foreign_keys)).toBe(1);
  });

  it("enforces foreign keys", async () => {
    await expect(
      t.db.habitLog.create({
        data: { habitId: "missing", gameDay: "2026-12-09", transactionId: "x" },
      }),
    ).rejects.toThrow();
  });
});
