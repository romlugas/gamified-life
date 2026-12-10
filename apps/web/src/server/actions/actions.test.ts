import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { resetGame } from "../services/testing";

let t: TestDatabase;
vi.mock("../db", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../db")>()),
  getDb: () => t.db,
}));

class RedirectSignal extends Error {
  constructor(readonly to: string) {
    super(`redirect:${to}`);
  }
}
let signedIn = true;
vi.mock("../auth/next", () => ({
  requireSession: async () => {
    if (!signedIn) throw new RedirectSignal("/login");
    return { id: "session", expiresAt: new Date() };
  },
}));
const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => revalidatePath(...args) }));

const { claimDailyLoginAction, updateAvatarAction } = await import("./player");
const { createAreaAction, setAreaManualExpAction } = await import("./areas");
const { createHabitAction, executeHabitAction, undoHabitAction } = await import("./habits");
const { listNotificationsAction, markAllNotificationsReadAction } = await import("./notifications");

beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(async () => {
  signedIn = true;
  revalidatePath.mockClear();
  await resetGame(t.db);
});

describe("server actions", () => {
  it("returns { ok: true, data, events } and revalidates the app", async () => {
    const area = await createAreaAction({ name: "Corps" });
    expect(area).toMatchObject({ ok: true, events: [] });
    if (!area.ok) return;
    const habit = await createHabitAction({ name: "Courir", lifeAreaId: area.data.id });
    if (!habit.ok) throw new Error("createHabitAction failed");

    revalidatePath.mockClear();
    const executed = await executeHabitAction(habit.data.id);
    expect(executed.ok).toBe(true);
    if (!executed.ok) return;
    expect(executed.data.reward).toEqual({ exp: 50, gold: 5, statPoints: 1 });
    expect(executed.events.map((e) => e.type)).toContain("STREAK_UPDATED");
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    // The whole result must survive the server action round trip.
    expect(JSON.parse(JSON.stringify(executed))).toEqual(executed);
  });

  it("returns { ok: false, error } with a stable code and a French message", async () => {
    const habit = await createHabitAction({ name: "Lire" });
    if (!habit.ok) throw new Error("createHabitAction failed");
    await executeHabitAction(habit.data.id);
    revalidatePath.mockClear();

    const again = await executeHabitAction(habit.data.id);
    expect(again).toEqual({
      ok: false,
      error: { code: "ALREADY_DONE_TODAY", message: "Cette habitude est déjà faite aujourd'hui." },
    });
    expect(revalidatePath).not.toHaveBeenCalled();

    expect(await undoHabitAction("nope")).toMatchObject({
      ok: false,
      error: { code: "NOT_FOUND" },
    });
    expect(await claimDailyLoginAction()).toMatchObject({ ok: true });
    expect(await claimDailyLoginAction()).toMatchObject({
      ok: false,
      error: { code: "ALREADY_CLAIMED_TODAY" },
    });
  });

  it("validates the payload and reports the failing fields", async () => {
    const bad = await createAreaAction({ name: "", barColor: "nope" });
    expect(bad.ok).toBe(false);
    if (bad.ok) return;
    expect(bad.error.code).toBe("VALIDATION");
    expect(Object.keys(bad.error.fieldErrors ?? {}).sort()).toEqual(["barColor", "name"]);

    // Garbage that bypasses the TypeScript types (a server action is a public endpoint).
    expect(await updateAvatarAction("not an object" as never)).toMatchObject({
      ok: false,
      error: { code: "VALIDATION" },
    });
    expect(await setAreaManualExpAction({ id: {}, manualExp: "1" } as never)).toMatchObject({
      ok: false,
      error: { code: "VALIDATION" },
    });
  });

  it("does not leak unexpected errors", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await t.db.avatar.deleteMany();
    const result = await updateAvatarAction({ name: "Aria" });
    expect(result).toMatchObject({ ok: false, error: { code: "NOT_SET_UP" } });

    const broken = vi
      .spyOn(t.db.notification, "findMany")
      .mockRejectedValue(new Error("SECRET /path/db"));
    const listed = await listNotificationsAction();
    expect(listed).toEqual({
      ok: false,
      error: { code: "INTERNAL", message: "Une erreur inattendue est survenue." },
    });
    broken.mockRestore();
    error.mockRestore();
  });

  it("refuses to run without a session (the guard redirects)", async () => {
    signedIn = false;
    await expect(executeHabitAction("any")).rejects.toBeInstanceOf(RedirectSignal);
    await expect(markAllNotificationsReadAction()).rejects.toBeInstanceOf(RedirectSignal);
    expect(await t.db.transaction.count()).toBe(0);
  });
});
