import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { SESSION_RENEW_AFTER_MS, SESSION_TTL_MS } from "./constants";
import {
  createSession,
  deleteSession,
  isWellFormedToken,
  purgeExpiredSessions,
  validateSession,
} from "./session";

let t: TestDatabase;
beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});

const T0 = new Date("2026-12-09T10:00:00Z");
const after = (ms: number) => new Date(T0.getTime() + ms);
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

describe("sessions", () => {
  it("creates a random 32-byte id that expires in 30 days", async () => {
    const a = await createSession(t.db, T0);
    const b = await createSession(t.db, T0);
    expect(a.id).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(a.id).not.toBe(b.id);
    expect(a.expiresAt.getTime()).toBe(T0.getTime() + SESSION_TTL_MS);
    expect(SESSION_TTL_MS).toBe(30 * DAY);
  });

  it("accepts a live session", async () => {
    const s = await createSession(t.db, T0);
    const found = await validateSession(t.db, s.id, after(DAY));
    expect(found?.id).toBe(s.id);
  });

  it("rejects unknown and malformed tokens without touching the database", async () => {
    expect(await validateSession(t.db, undefined, T0)).toBeNull();
    expect(await validateSession(t.db, "short", T0)).toBeNull();
    expect(await validateSession(t.db, "x".repeat(43), T0)).toBeNull();
    expect(isWellFormedToken("a".repeat(43))).toBe(true);
    expect(isWellFormedToken("a".repeat(44))).toBe(false);
  });

  it("expires after 30 days and deletes the row", async () => {
    const s = await createSession(t.db, T0);
    expect(await validateSession(t.db, s.id, after(SESSION_TTL_MS - 1))).not.toBeNull();
    // The check above renewed it (more than an hour passed), so measure from the renewal.
    const s2 = await createSession(t.db, T0);
    expect(await validateSession(t.db, s2.id, after(SESSION_TTL_MS))).toBeNull();
    expect(await t.db.session.findUnique({ where: { id: s2.id } })).toBeNull();
  });

  it("renews the expiry (sliding) once more than an hour has passed", async () => {
    const s = await createSession(t.db, T0);
    const renewed = await validateSession(t.db, s.id, after(10 * DAY));
    expect(renewed?.expiresAt.getTime()).toBe(after(10 * DAY).getTime() + SESSION_TTL_MS);
    const row = await t.db.session.findUniqueOrThrow({ where: { id: s.id } });
    expect(row.expiresAt.getTime()).toBe(after(10 * DAY).getTime() + SESSION_TTL_MS);
    expect(row.lastSeenAt.getTime()).toBe(after(10 * DAY).getTime());
    // Still alive 39 days after creation thanks to the renewal.
    expect(await validateSession(t.db, s.id, after(39 * DAY))).not.toBeNull();
  });

  it("does not write on every read: no renewal within the hour", async () => {
    const s = await createSession(t.db, T0);
    const early = await validateSession(t.db, s.id, after(SESSION_RENEW_AFTER_MS - 1));
    expect(early?.expiresAt.getTime()).toBe(s.expiresAt.getTime());
    const row = await t.db.session.findUniqueOrThrow({ where: { id: s.id } });
    expect(row.lastSeenAt.getTime()).toBe(T0.getTime());
  });

  it("deletes a session on logout (and ignores junk)", async () => {
    const s = await createSession(t.db, T0);
    await deleteSession(t.db, s.id);
    expect(await validateSession(t.db, s.id, T0)).toBeNull();
    await expect(deleteSession(t.db, "junk")).resolves.toBeUndefined();
    await expect(deleteSession(t.db, undefined)).resolves.toBeUndefined();
  });

  it("purges only expired sessions", async () => {
    await t.db.session.deleteMany();
    const old = await createSession(t.db, T0);
    const fresh = await createSession(t.db, after(40 * DAY));
    expect(await purgeExpiredSessions(t.db, after(31 * DAY))).toBe(1);
    expect(await t.db.session.findUnique({ where: { id: old.id } })).toBeNull();
    expect(await t.db.session.findUnique({ where: { id: fresh.id } })).not.toBeNull();
  });
});
