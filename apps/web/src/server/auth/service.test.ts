import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { hashPassword } from "./password";
import { createLoginLimiters, type LoginLimiters } from "./rate-limit";
import {
  SetupError,
  createInitialUser,
  hasUser,
  login,
  logout,
  resetAuthIfRequested,
  validateCredentials,
} from "./service";
import { validateSession } from "./session";

const FAST = { N: 1024, r: 8, p: 1 };
const PASSWORD = "a long enough password";

let t: TestDatabase;
beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(async () => {
  await t.db.session.deleteMany();
  await t.db.user.deleteMany();
});

async function expectSetupError(promise: Promise<unknown>, code: string) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(SetupError);
  expect((error as SetupError).code).toBe(code);
}

describe("validateCredentials", () => {
  it("trims the username and enforces the password rules", () => {
    expect(validateCredentials({ username: "  hero ", password: PASSWORD }).username).toBe("hero");
    expect(() => validateCredentials({ username: " ", password: PASSWORD })).toThrow(SetupError);
    expect(() => validateCredentials({ username: "a".repeat(65), password: PASSWORD })).toThrow();
    expect(() => validateCredentials({ username: "bad\nname", password: PASSWORD })).toThrow();
    expect(() => validateCredentials({ username: "hero", password: "123456789" })).toThrow();
    expect(() => validateCredentials({ username: "hero", password: "1234567890" })).not.toThrow();
    expect(() => validateCredentials({ username: "hero", password: "x".repeat(257) })).toThrow();
    expect(() =>
      validateCredentials({ username: "hero", password: PASSWORD, confirmation: "other password" }),
    ).toThrow();
  });
});

describe("createInitialUser", () => {
  it("creates the account with a hashed password", async () => {
    expect(await hasUser(t.db)).toBe(false);
    const user = await createInitialUser(t.db, { username: "hero", password: PASSWORD }, FAST);
    expect(user.username).toBe("hero");
    expect(await hasUser(t.db)).toBe(true);
    const row = await t.db.user.findFirstOrThrow();
    expect(row.passwordHash.startsWith("scrypt$")).toBe(true);
    expect(row.passwordHash).not.toContain(PASSWORD);
  });

  it("reports each invalid input with its code", async () => {
    await expectSetupError(
      createInitialUser(t.db, { username: "", password: PASSWORD }),
      "username",
    );
    await expectSetupError(
      createInitialUser(t.db, { username: "hero", password: "short" }),
      "password_short",
    );
    await expectSetupError(
      createInitialUser(t.db, { username: "hero", password: PASSWORD, confirmation: "nope" }),
      "mismatch",
    );
    expect(await hasUser(t.db)).toBe(false);
  });

  it("is closed once a user exists", async () => {
    await createInitialUser(t.db, { username: "hero", password: PASSWORD }, FAST);
    await expectSetupError(
      createInitialUser(t.db, { username: "other", password: PASSWORD }, FAST),
      "closed",
    );
    expect(await t.db.user.count()).toBe(1);
  });

  it("lets only one of two concurrent setups win", async () => {
    const results = await Promise.allSettled([
      createInitialUser(t.db, { username: "one", password: PASSWORD }, FAST),
      createInitialUser(t.db, { username: "two", password: PASSWORD }, FAST),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const rejected = results.find((r) => r.status === "rejected");
    expect((rejected as PromiseRejectedResult).reason).toBeInstanceOf(SetupError);
    expect(await t.db.user.count()).toBe(1);
  });
});

describe("login and logout", () => {
  let limiters: LoginLimiters;
  const attempt = (password: string, username = "hero", ip = "10.0.0.1") =>
    login(t.db, { username, password, ip }, limiters);

  beforeEach(async () => {
    limiters = createLoginLimiters();
    await createInitialUser(t.db, { username: "hero", password: PASSWORD }, FAST);
  });

  it("opens a session for the right credentials (username is case-insensitive)", async () => {
    const result = await attempt(PASSWORD, " HERO ");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(await validateSession(t.db, result.session.id)).not.toBeNull();
  });

  it("refuses a wrong password or username with the same answer", async () => {
    expect(await attempt("wrong password!")).toEqual({ ok: false, reason: "invalid" });
    expect(await attempt(PASSWORD, "someone")).toEqual({ ok: false, reason: "invalid" });
    expect(await t.db.session.count()).toBe(0);
  });

  it("refuses the 6th attempt after 5 failures, even with the right password", async () => {
    for (let i = 0; i < 5; i++)
      expect(await attempt("wrong password!")).toEqual({ ok: false, reason: "invalid" });
    const blocked = await attempt(PASSWORD);
    expect(blocked.ok).toBe(false);
    expect(blocked).toMatchObject({ reason: "rate_limited" });
    expect((blocked as { retryAfterSeconds: number }).retryAfterSeconds).toBeGreaterThan(14 * 60);
    // Another address is not affected.
    expect((await attempt(PASSWORD, "hero", "10.0.0.2")).ok).toBe(true);
  });

  it("counts concurrent wrong logins before hashing: 20 at once, only 5 are tried", async () => {
    const results = await Promise.all(Array.from({ length: 20 }, () => attempt("wrong password!")));
    expect(results.filter((r) => !r.ok && r.reason === "invalid")).toHaveLength(5);
    expect(results.filter((r) => !r.ok && r.reason === "rate_limited")).toHaveLength(15);
    // The IP stays locked, even with the right password.
    expect(await attempt(PASSWORD)).toMatchObject({ reason: "rate_limited" });
  });

  it("bounds a concurrent burst from many addresses with the global limit", async () => {
    const results = await Promise.all(
      Array.from({ length: 80 }, (_, i) => attempt("wrong password!", "hero", `10.1.0.${i}`)),
    );
    expect(results.filter((r) => !r.ok && r.reason === "invalid")).toHaveLength(50);
    expect(results.filter((r) => !r.ok && r.reason === "rate_limited")).toHaveLength(30);
  });

  it("accepts the right password once the window of a concurrent burst has passed", async () => {
    let clock = 1_000_000;
    limiters = createLoginLimiters(() => clock);
    await Promise.all(Array.from({ length: 10 }, () => attempt("wrong password!")));
    expect(await attempt(PASSWORD)).toMatchObject({ reason: "rate_limited" });
    clock += 15 * 60 * 1000;
    expect((await attempt(PASSWORD)).ok).toBe(true);
  });

  it("does not charge a successful login or a missing account to the limits", async () => {
    for (let i = 0; i < 60; i++)
      expect((await attempt(PASSWORD, "hero", `10.2.0.${i}`)).ok).toBe(true);
    expect(limiters.global.check("*")).toEqual({ allowed: true });
    await t.db.user.deleteMany();
    for (let i = 0; i < 10; i++) {
      expect(await attempt(PASSWORD)).toEqual({ ok: false, reason: "setup_required" });
    }
    expect(limiters.perIp.check("10.0.0.1")).toEqual({ allowed: true });
    expect(limiters.global.check("*")).toEqual({ allowed: true });
  });

  it("clears the failure count after a successful login", async () => {
    for (let i = 0; i < 4; i++) await attempt("wrong password!");
    expect((await attempt(PASSWORD)).ok).toBe(true);
    for (let i = 0; i < 4; i++) await attempt("wrong password!");
    expect((await attempt(PASSWORD)).ok).toBe(true);
  });

  it("applies the global limit across addresses", async () => {
    for (let i = 0; i < 50; i++) limiters.global.recordFailure("*");
    expect(await attempt(PASSWORD, "hero", "10.9.9.9")).toMatchObject({ reason: "rate_limited" });
  });

  it("asks for the setup when no account exists", async () => {
    await t.db.user.deleteMany();
    expect(await attempt(PASSWORD)).toEqual({ ok: false, reason: "setup_required" });
  });

  it("removes expired sessions when someone logs in", async () => {
    await t.db.session.create({ data: { id: "e".repeat(43), expiresAt: new Date(0) } });
    await attempt(PASSWORD);
    expect(await t.db.session.findUnique({ where: { id: "e".repeat(43) } })).toBeNull();
  });

  it("logout deletes the session", async () => {
    const result = await attempt(PASSWORD);
    if (!result.ok) throw new Error("login failed");
    await logout(t.db, result.session.id);
    expect(await validateSession(t.db, result.session.id)).toBeNull();
    await expect(logout(t.db, undefined)).resolves.toBeUndefined();
  });

  it("checks the hash stored with its own parameters", async () => {
    await t.db.user.updateMany({
      data: { passwordHash: await hashPassword(PASSWORD, { N: 2048, r: 8, p: 1 }) },
    });
    expect((await attempt(PASSWORD)).ok).toBe(true);
  });
});

describe("resetAuthIfRequested (RESET_AUTH)", () => {
  async function seed() {
    await t.db.$transaction([
      t.db.avatar.deleteMany(),
      t.db.lifeArea.deleteMany(),
      t.db.setting.deleteMany(),
    ]);
    await createInitialUser(t.db, { username: "hero", password: PASSWORD }, FAST);
    await t.db.session.create({
      data: { id: "s".repeat(43), expiresAt: new Date(Date.now() + 1e9) },
    });
    await t.db.avatar.create({
      data: { name: "Hero", primaryColor: "#fff", secondaryColor: "#000" },
    });
    await t.db.lifeArea.create({ data: { name: "Santé" } });
    await t.db.setting.create({ data: { key: "theme", value: "dark" } });
  }

  it("does nothing unless RESET_AUTH is true", async () => {
    await seed();
    const log = { warn: vi.fn() };
    for (const env of [{}, { RESET_AUTH: "false" }, { RESET_AUTH: "1" }, { RESET_AUTH: "" }]) {
      expect(await resetAuthIfRequested(t.db, env, log)).toBe(false);
    }
    expect(await t.db.user.count()).toBe(1);
    expect(await t.db.session.count()).toBe(1);
    expect(log.warn).not.toHaveBeenCalled();
  });

  it("deletes users and sessions only, keeps game data, and logs a warning", async () => {
    await seed();
    const log = { warn: vi.fn() };
    expect(await resetAuthIfRequested(t.db, { RESET_AUTH: " True " }, log)).toBe(true);
    expect(await t.db.user.count()).toBe(0);
    expect(await t.db.session.count()).toBe(0);
    expect(await t.db.avatar.count()).toBe(1);
    expect(await t.db.lifeArea.count()).toBe(1);
    expect(await t.db.setting.count()).toBe(1);
    expect(log.warn).toHaveBeenCalledTimes(1);
    expect(String(log.warn.mock.calls[0][0])).toContain("RESET_AUTH=true");
    // The first-run setup is available again.
    expect(await hasUser(t.db)).toBe(false);
    await createInitialUser(t.db, { username: "again", password: PASSWORD }, FAST);
  });
});
