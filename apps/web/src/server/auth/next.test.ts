import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { createSession } from "./session";

// The Next.js request APIs only exist inside a request: replace them with test doubles.
const cookieJar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined),
  }),
  headers: async () => new Headers(),
}));
class RedirectSignal extends Error {
  constructor(readonly to: string) {
    super(`redirect:${to}`);
  }
}
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new RedirectSignal(to);
  },
}));

let t: TestDatabase;
vi.mock("../db", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../db")>()),
  getDb: () => t.db,
}));

const { getSession, requireSession, withSession } = await import("./next");

beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(async () => {
  cookieJar.clear();
  await t.db.session.deleteMany();
  await t.db.user.deleteMany();
});

async function redirectTarget(promise: Promise<unknown>): Promise<string> {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(RedirectSignal);
  return (error as RedirectSignal).to;
}

describe("requireSession", () => {
  it("redirects to /setup while no account exists", async () => {
    expect(await redirectTarget(requireSession())).toBe("/setup");
  });

  it("redirects to /login without a valid cookie once an account exists", async () => {
    await t.db.user.create({ data: { id: "owner", username: "hero", passwordHash: "x" } });
    expect(await redirectTarget(requireSession())).toBe("/login");
    cookieJar.set("gl_session", "z".repeat(43));
    expect(await redirectTarget(requireSession())).toBe("/login");
    expect(await getSession()).toBeNull();
  });

  it("returns the session for a valid cookie", async () => {
    const session = await createSession(t.db);
    cookieJar.set("gl_session", session.id);
    expect((await requireSession()).id).toBe(session.id);
  });
});

describe("withSession", () => {
  it("runs the action with the session, and never without one", async () => {
    await t.db.user.create({ data: { id: "owner", username: "hero", passwordHash: "x" } });
    const action = vi.fn(async (session: { id: string }, n: number) => `${session.id}:${n}`);
    const guarded = withSession(action);

    expect(await redirectTarget(guarded(1))).toBe("/login");
    expect(action).not.toHaveBeenCalled();

    const session = await createSession(t.db);
    cookieJar.set("gl_session", session.id);
    expect(await guarded(2)).toBe(`${session.id}:2`);
    expect(action).toHaveBeenCalledTimes(1);
  });
});
