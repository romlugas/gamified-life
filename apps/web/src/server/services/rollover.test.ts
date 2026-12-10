import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AVATAR_ID } from "../seed";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { createArea } from "./areas";
import { createHabit, executeHabit, getHabit, setHabitArchived } from "./habits";
import { claimDailyLogin } from "./login";
import { getDashboard } from "./player";
import { runRollover } from "./rollover";
import { LAST_ROLLOVER_KEY } from "./settings";
import { ctxAt, resetGame } from "./testing";

let t: TestDatabase;
beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(() => resetGame(t.db));

const day = (n: number) => `2026-12-${String(n).padStart(2, "0")}T10:00:00Z`;
const avatar = () => t.db.avatar.findUniqueOrThrow({ where: { id: AVATAR_ID } });
const lastRollover = async () =>
  (await t.db.setting.findUnique({ where: { key: LAST_ROLLOVER_KEY } }))?.value;
const lostNotifications = () => t.db.notification.findMany({ where: { kind: "STREAK_LOST" } });

async function habitWithStreak(name: string, days: number[]) {
  const habit = (await createHabit(ctxAt(t.db, day(days[0]!)), { name })).data;
  for (const d of days) await executeHabit(ctxAt(t.db, day(d)), habit.id);
  return habit;
}

describe("runRollover", () => {
  it("resets broken streaks, notifies once per streak and records the day", async () => {
    const broken = await habitWithStreak("Lire", [9, 10, 11]);
    const alive = await habitWithStreak("Sport", [10, 11, 12]);
    await claimDailyLogin(ctxAt(t.db, day(9)));
    await claimDailyLogin(ctxAt(t.db, day(10)));

    // On the 13th: Lire (last 11th) and login (last 10th) are lost, Sport (last 12th = yesterday) lives.
    const result = await runRollover(ctxAt(t.db, day(13)));
    expect(result).toMatchObject({ day: "2026-12-13", ran: true });
    expect(result.events).toEqual(
      expect.arrayContaining([
        { type: "STREAK_LOST", kind: "login", previous: 2 },
        { type: "STREAK_LOST", kind: "habit", habitId: broken.id, previous: 3 },
      ]),
    );
    expect(result.events).toHaveLength(2);

    expect((await avatar()).loginStreak).toBe(0);
    expect((await t.db.habit.findUniqueOrThrow({ where: { id: broken.id } })).streak).toBe(0);
    expect((await t.db.habit.findUniqueOrThrow({ where: { id: alive.id } })).streak).toBe(3);
    const lost = await lostNotifications();
    expect(lost).toHaveLength(2);
    expect(lost.map((n) => n.body).join(" ")).toContain("Lire");
    expect(await lastRollover()).toBe("2026-12-13");
  });

  it("is idempotent: the second run for the same game day changes nothing", async () => {
    await habitWithStreak("Lire", [9, 10]);
    await claimDailyLogin(ctxAt(t.db, day(9)));
    await runRollover(ctxAt(t.db, day(13)));
    const snapshot = {
      habits: await t.db.habit.findMany({ orderBy: { id: "asc" } }),
      avatar: await avatar(),
      notifications: await t.db.notification.count(),
    };
    const again = await runRollover(ctxAt(t.db, "2026-12-13T22:00:00Z"));
    expect(again).toEqual({ day: "2026-12-13", ran: false, events: [] });
    expect(await t.db.habit.findMany({ orderBy: { id: "asc" } })).toEqual(snapshot.habits);
    expect(await avatar()).toEqual(snapshot.avatar);
    expect(await t.db.notification.count()).toBe(snapshot.notifications);
  });

  it("does not create a second notification when streaks are already 0 on a later day", async () => {
    await habitWithStreak("Lire", [9]);
    await runRollover(ctxAt(t.db, day(12)));
    await runRollover(ctxAt(t.db, day(13)));
    expect(await lostNotifications()).toHaveLength(1);
    expect(await lastRollover()).toBe("2026-12-13");
  });

  it("covers any downtime in one catch-up run", async () => {
    const habit = await habitWithStreak("Lire", [9, 10]);
    // The server was off for three weeks.
    const result = await runRollover(ctxAt(t.db, "2027-01-05T10:00:00Z"));
    expect(result.events).toEqual([
      { type: "STREAK_LOST", kind: "habit", habitId: habit.id, previous: 2 },
    ]);
    expect(await lastRollover()).toBe("2027-01-05");
  });

  it("keeps a streak whose last day is yesterday or today", async () => {
    await habitWithStreak("Lire", [11, 12]);
    await claimDailyLogin(ctxAt(t.db, day(12)));
    const result = await runRollover(ctxAt(t.db, day(13)));
    expect(result.events).toEqual([]);
    expect((await avatar()).loginStreak).toBe(1);
    expect(await lostNotifications()).toHaveLength(0);
  });

  it("resets archived habits silently", async () => {
    const habit = await habitWithStreak("Vieux", [9, 10]);
    await setHabitArchived(ctxAt(t.db, day(10)), { id: habit.id, archived: true });
    const result = await runRollover(ctxAt(t.db, day(14)));
    expect(result.events).toEqual([]);
    expect((await t.db.habit.findUniqueOrThrow({ where: { id: habit.id } })).streak).toBe(0);
    expect(await lostNotifications()).toHaveLength(0);
  });

  it("uses the game day, so DAY_START_HOUR moves the boundary", async () => {
    const habit = await habitWithStreak("Lire", [9]);
    // 01:00 UTC on the 11th with a 04:00 day start is still the 10th: the 9th is yesterday.
    const early = ctxAt(t.db, "2026-12-11T01:00:00Z", { dayStartHour: 4 });
    expect((await runRollover(early)).events).toEqual([]);
    expect((await getHabit(early, habit.id)).streak).toBe(1);
    // After 04:00 it is the 11th: the streak is lost (a new day, so the rollover runs again).
    const later = ctxAt(t.db, "2026-12-11T05:00:00Z", { dayStartHour: 4 });
    expect((await runRollover(later)).events).toHaveLength(1);
  });

  it("works on an empty database and without an avatar", async () => {
    expect((await runRollover(ctxAt(t.db, day(9)))).ran).toBe(true);
    await t.db.avatar.deleteMany();
    await t.db.setting.deleteMany({ where: { key: LAST_ROLLOVER_KEY } });
    expect((await runRollover(ctxAt(t.db, day(10)))).ran).toBe(true);
  });

  it("agrees with the reads before and after it runs", async () => {
    await createArea(ctxAt(t.db, day(9)), { name: "Corps" });
    await claimDailyLogin(ctxAt(t.db, day(9)));
    const readBefore = (await getDashboard(ctxAt(t.db, day(12)))).login.streak;
    await runRollover(ctxAt(t.db, day(12)));
    const readAfter = (await getDashboard(ctxAt(t.db, day(12)))).login.streak;
    expect([readBefore, readAfter]).toEqual([0, 0]);
  });
});
