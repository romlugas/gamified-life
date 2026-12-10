import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AVATAR_ID } from "../seed";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { createArea } from "./areas";
import { claimDailyLogin } from "./login";
import { recomputeTotals } from "./ledger";
import {
  createHabit,
  deleteHabit,
  executeHabit,
  getHabit,
  listHabits,
  setHabitArchived,
  undoHabit,
  updateHabit,
} from "./habits";
import { ctxAt, errorOf, expectCode, resetGame } from "./testing";

let t: TestDatabase;
beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(() => resetGame(t.db));

const D1 = "2026-12-09T10:00:00Z";
const D2 = "2026-12-10T10:00:00Z";
const D3 = "2026-12-11T10:00:00Z";
const D6 = "2026-12-14T10:00:00Z";

async function setup(input: Partial<Parameters<typeof createHabit>[1]> = {}) {
  const area = (await createArea(ctxAt(t.db, D1), { name: "Esprit" })).data;
  const habit = (
    await createHabit(ctxAt(t.db, D1), { name: "Lire", lifeAreaId: area.id, ...input })
  ).data;
  return { area, habit };
}

const avatar = () => t.db.avatar.findUniqueOrThrow({ where: { id: AVATAR_ID } });

describe("executeHabit", () => {
  it("writes the ledger row, the notification, the totals and the streak in one go", async () => {
    const { area, habit } = await setup();
    const { data, events } = await executeHabit(ctxAt(t.db, D1), habit.id);

    // Normal difficulty, streak 1: 50 EXP, 5 Gold, 1 stat point (spec §11).
    expect(data.reward).toEqual({ exp: 50, gold: 5, statPoints: 1 });
    expect(data).toMatchObject({ streak: 1, bonusPct: 100 });

    const rows = await t.db.transaction.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      source: "HABIT",
      sourceId: habit.id,
      lifeAreaId: area.id,
      direction: "EARN",
      gameDay: "2026-12-09",
      exp: 50,
      gold: 5,
      statPoints: 1,
      reversalOfId: null,
    });

    // One notification for the action, plus the level-ups it caused (player 1 -> 2, area 1 -> 3).
    const notifications = await t.db.notification.findMany({ where: { kind: "HABIT" } });
    expect(notifications).toHaveLength(1);
    expect(notifications[0]).toMatchObject({
      exp: 50,
      gold: 5,
      transactionId: rows[0]!.id,
      readAt: null,
    });
    expect(notifications[0]!.body).toContain("Lire");
    expect(await t.db.notification.count()).toBe(3);

    expect(await avatar()).toMatchObject({ totalExp: 50, gold: 5, statPoints: 1 });
    expect(await t.db.lifeArea.findUniqueOrThrow({ where: { id: area.id } })).toMatchObject({
      totalExp: 50,
      totalGold: 5,
    });
    expect(await t.db.habit.findUniqueOrThrow({ where: { id: habit.id } })).toMatchObject({
      streak: 1,
      lastDoneDay: "2026-12-09",
    });
    expect(await t.db.habitLog.count({ where: { habitId: habit.id } })).toBe(1);

    expect(events.map((e) => e.type)).toEqual([
      "EXP_GAINED",
      "GOLD_GAINED",
      "STAT_POINTS_GAINED",
      "LEVEL_UP",
      "LEVEL_UP",
      "STREAK_UPDATED",
    ]);
    expect(events.at(-1)).toEqual({
      type: "STREAK_UPDATED",
      kind: "habit",
      habitId: habit.id,
      streak: 1,
      bonusPct: 100,
    });
    expect(data.snapshot.player).toMatchObject({ totalExp: 50, gold: 5, statPoints: 1, level: 2 });
  });

  it("applies difficulty and the streak bonus over consecutive days", async () => {
    const { habit } = await setup({ name: "Sport", difficulty: "HARD" });
    // Hard = x1.5: 75 EXP / 7.5 -> 8 Gold on day 1.
    const day1 = await executeHabit(ctxAt(t.db, D1), habit.id);
    expect(day1.data.reward).toMatchObject({ exp: 75, gold: 8 });
    await executeHabit(ctxAt(t.db, D2), habit.id);
    const day3 = await executeHabit(ctxAt(t.db, D3), habit.id);
    // Streak 3 = +10 %: 50 x 1.5 x 1.10 = 82.5 -> 83.
    expect(day3.data).toMatchObject({ streak: 3, bonusPct: 110 });
    expect(day3.data.reward.exp).toBe(83);
    expect((await t.db.habit.findUniqueOrThrow({ where: { id: habit.id } })).streak).toBe(3);
  });

  it("restarts the streak at 1 after a missed day", async () => {
    const { habit } = await setup();
    await executeHabit(ctxAt(t.db, D1), habit.id);
    const result = await executeHabit(ctxAt(t.db, D3), habit.id);
    expect(result.data.streak).toBe(1);
  });

  it("refuses a non-repeatable habit the second time on the same game day", async () => {
    const { habit } = await setup();
    await executeHabit(ctxAt(t.db, D1), habit.id);
    await expectCode(executeHabit(ctxAt(t.db, D1), habit.id), "ALREADY_DONE_TODAY");
    expect(await t.db.transaction.count()).toBe(1);
    expect((await avatar()).totalExp).toBe(50);
    // The next game day is fine.
    await executeHabit(ctxAt(t.db, D2), habit.id);
  });

  it("lets a repeatable habit run again, with a stat point only the first time", async () => {
    const { habit } = await setup({ name: "Eau", repeatable: true });
    const first = await executeHabit(ctxAt(t.db, D1), habit.id);
    const second = await executeHabit(ctxAt(t.db, D1), habit.id);
    expect(first.data.reward.statPoints).toBe(1);
    expect(second.data.reward).toEqual({ exp: 50, gold: 5, statPoints: 0 });
    expect(second.data.streak).toBe(1);
    expect((await avatar()).statPoints).toBe(1);
    expect(second.data.habit.doneCountToday).toBe(2);
  });

  it("refuses an archived or unknown habit", async () => {
    const { habit } = await setup();
    await setHabitArchived(ctxAt(t.db, D1), { id: habit.id, archived: true });
    await expectCode(executeHabit(ctxAt(t.db, D1), habit.id), "ARCHIVED");
    await expectCode(executeHabit(ctxAt(t.db, D1), "nope"), "NOT_FOUND");
  });

  it("counts the game day with DAY_START_HOUR", async () => {
    const { habit } = await setup();
    // 02:00 UTC with a 04:00 day start still belongs to the previous game day.
    await executeHabit(ctxAt(t.db, "2026-12-10T02:00:00Z", { dayStartHour: 4 }), habit.id);
    expect((await t.db.transaction.findFirstOrThrow()).gameDay).toBe("2026-12-09");
    await expectCode(
      executeHabit(ctxAt(t.db, "2026-12-10T03:59:00Z", { dayStartHour: 4 }), habit.id),
      "ALREADY_DONE_TODAY",
    );
  });

  it("creates one extra notification per level-up and rank-up", async () => {
    const { area, habit } = await setup({ name: "Marathon", habitExp: 3000, habitGold: 0 });
    // 3,000 EXP from zero: player level 1 -> 10 (rank 1 -> 3), area level 1 -> well above.
    const { events } = await executeHabit(ctxAt(t.db, D1), habit.id);
    expect(events).toContainEqual({ type: "LEVEL_UP", scope: "player", from: 1, to: 10 });
    expect(events).toContainEqual({ type: "RANK_UP", from: 1, to: 3, name: "Aventurier" });
    expect(events).toContainEqual(
      expect.objectContaining({ type: "LEVEL_UP", scope: "area", areaId: area.id, from: 1 }),
    );

    const kinds = (await t.db.notification.findMany()).map((n) => n.kind).sort();
    expect(kinds).toEqual(["HABIT", "LEVEL_UP", "LEVEL_UP", "RANK_UP"]);
    const titles = (await t.db.notification.findMany()).map((n) => n.title);
    expect(titles).toContain("Niveau 10 atteint !");
    expect(titles).toContain("Nouveau rang : Aventurier");
    expect(titles.some((title) => title.endsWith("en Esprit !"))).toBe(true);
  });

  it("lets only one of two concurrent executions through", async () => {
    const { habit } = await setup();
    const results = await Promise.allSettled([
      executeHabit(ctxAt(t.db, D1), habit.id),
      executeHabit(ctxAt(t.db, D1), habit.id),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await t.db.transaction.count()).toBe(1);
    expect((await avatar()).totalExp).toBe(50);
  });
});

describe("undoHabit", () => {
  it("restores the totals exactly and writes a reversal row", async () => {
    const { area, habit } = await setup();
    await claimDailyLogin(ctxAt(t.db, D1));
    const before = await avatar();
    const areaBefore = await t.db.lifeArea.findUniqueOrThrow({ where: { id: area.id } });

    const executed = await executeHabit(ctxAt(t.db, D1), habit.id);
    const undone = await undoHabit(ctxAt(t.db, D1), habit.id);

    const after = await avatar();
    expect(after).toMatchObject({
      totalExp: before.totalExp,
      gold: before.gold,
      statPoints: before.statPoints,
    });
    const areaAfter = await t.db.lifeArea.findUniqueOrThrow({ where: { id: area.id } });
    expect(areaAfter).toMatchObject({
      totalExp: areaBefore.totalExp,
      totalGold: areaBefore.totalGold,
    });

    const original = await t.db.transaction.findUniqueOrThrow({
      where: { id: executed.data.transactionId },
    });
    const reversal = await t.db.transaction.findUniqueOrThrow({
      where: { id: undone.data.transactionId },
    });
    expect(reversal).toMatchObject({
      reversalOfId: original.id,
      exp: -50,
      gold: -5,
      statPoints: -1,
      source: "HABIT",
      lifeAreaId: area.id,
    });
    // Nothing is ever deleted from the ledger.
    expect(await t.db.transaction.count()).toBe(3);
    expect(undone.events).toEqual([{ type: "REVERSED", transactionId: original.id }]);

    expect(await t.db.habitLog.count({ where: { habitId: habit.id } })).toBe(0);
    expect(await t.db.habit.findUniqueOrThrow({ where: { id: habit.id } })).toMatchObject({
      streak: 0,
      lastDoneDay: null,
    });
    const reversed = await t.db.notification.findFirstOrThrow({ where: { kind: "REVERSED" } });
    expect(reversed).toMatchObject({ exp: -50, gold: -5, transactionId: reversal.id });

    // The ledger agrees with the caches.
    expect(await recomputeTotals(ctxAt(t.db, D1))).toEqual({
      avatarChanged: false,
      areasChanged: 0,
      habitsChanged: 0,
    });
  });

  it("recomputes the streak from the remaining logs and allows doing the habit again", async () => {
    const { habit } = await setup();
    await executeHabit(ctxAt(t.db, D1), habit.id);
    await executeHabit(ctxAt(t.db, D2), habit.id);
    const undone = await undoHabit(ctxAt(t.db, D2), habit.id);
    expect(undone.data.streak).toBe(1);
    expect(undone.data.habit).toMatchObject({ streak: 1, canExecute: true, canUndo: false });
    const again = await executeHabit(ctxAt(t.db, D2), habit.id);
    // The stat point comes back with the first execution of the day.
    expect(again.data.reward.statPoints).toBe(1);
    expect(again.data.streak).toBe(2);
  });

  it("undoes the latest of several executions first", async () => {
    const { habit } = await setup({ repeatable: true });
    await executeHabit(ctxAt(t.db, D1), habit.id);
    await executeHabit(ctxAt(t.db, D1), habit.id);
    await undoHabit(ctxAt(t.db, D1), habit.id);
    // The first execution (the one with the stat point) is still there.
    expect(await avatar()).toMatchObject({ totalExp: 50, statPoints: 1 });
    expect(await t.db.habitLog.count()).toBe(1);
  });

  it("only works on the current game day", async () => {
    const { habit } = await setup();
    await expectCode(undoHabit(ctxAt(t.db, D1), habit.id), "NOTHING_TO_UNDO");
    await executeHabit(ctxAt(t.db, D1), habit.id);
    await expectCode(undoHabit(ctxAt(t.db, D2), habit.id), "UNDO_WINDOW_CLOSED");
    expect((await avatar()).totalExp).toBe(50);
  });

  it("never produces a level-up event", async () => {
    const { habit } = await setup({ habitExp: 3000 });
    await executeHabit(ctxAt(t.db, D1), habit.id);
    const { events } = await undoHabit(ctxAt(t.db, D1), habit.id);
    expect(events.map((e) => e.type)).toEqual(["REVERSED"]);
    expect((await avatar()).totalExp).toBe(0);
  });
});

describe("habit CRUD and listing", () => {
  it("creates with the default amounts and validates the input", async () => {
    const { habit } = await setup();
    expect(habit).toMatchObject({
      name: "Lire",
      difficulty: "NORMAL",
      habitExp: 50,
      habitGold: 5,
      repeatable: false,
      streak: 0,
      canExecute: true,
      canUndo: false,
      nextBonusPct: 100,
    });
    expect(habit.nextReward).toEqual({ exp: 50, gold: 5, statPoints: 1 });

    const bad = await errorOf(
      createHabit(ctxAt(t.db, D1), { name: " ", habitExp: -1, color: "red" } as never),
    );
    expect(bad.code).toBe("VALIDATION");
    expect(Object.keys(bad.fieldErrors ?? {}).sort()).toEqual(["color", "habitExp", "name"]);
    await expectCode(
      createHabit(ctxAt(t.db, D1), { name: "x", lifeAreaId: "missing" }),
      "VALIDATION",
    );
    await expectCode(createHabit(ctxAt(t.db, D1), { name: "x", habitExp: 100_001 }), "VALIDATION");
    await expectCode(createHabit(ctxAt(t.db, D1), { name: "x", extra: 1 } as never), "VALIDATION");
  });

  it("updates a subset of fields and leaves the others alone", async () => {
    const { habit } = await setup({ name: "Lire", habitExp: 80, repeatable: true });
    const updated = await updateHabit(ctxAt(t.db, D1), habit.id, { name: "Lire 20 min" });
    expect(updated.data).toMatchObject({ name: "Lire 20 min", habitExp: 80, repeatable: true });
    await expectCode(updateHabit(ctxAt(t.db, D1), habit.id, {}), "VALIDATION");
    await expectCode(updateHabit(ctxAt(t.db, D1), "nope", { name: "x" }), "NOT_FOUND");
    const detached = await updateHabit(ctxAt(t.db, D1), habit.id, { lifeAreaId: null });
    expect(detached.data.lifeAreaId).toBeNull();
  });

  it("deletes a habit without history and refuses one with history", async () => {
    const { habit } = await setup();
    const other = (await createHabit(ctxAt(t.db, D1), { name: "Autre" })).data;
    await executeHabit(ctxAt(t.db, D1), habit.id);
    await expectCode(deleteHabit(ctxAt(t.db, D1), habit.id), "HAS_HISTORY");
    await deleteHabit(ctxAt(t.db, D1), other.id);
    expect(await t.db.habit.count()).toBe(1);
  });

  it("lists habits with today's state, the effective streak and a reward preview", async () => {
    const { habit } = await setup();
    await executeHabit(ctxAt(t.db, D1), habit.id);
    await executeHabit(ctxAt(t.db, D2), habit.id);

    const onDay2 = (await listHabits(ctxAt(t.db, D2)))[0]!;
    expect(onDay2).toMatchObject({
      streak: 2,
      doneCountToday: 1,
      canExecute: false,
      canUndo: true,
    });

    const onDay3 = (await listHabits(ctxAt(t.db, D3)))[0]!;
    // Last done yesterday: the streak is alive and the next execution reaches 3 (+10 %).
    expect(onDay3).toMatchObject({
      streak: 2,
      doneCountToday: 0,
      canExecute: true,
      canUndo: false,
    });
    expect(onDay3.nextBonusPct).toBe(110);
    expect(onDay3.nextReward.exp).toBe(55);

    // After a gap the cached value is still 2, but the read applies the rule: 0.
    const onDay6 = await getHabit(ctxAt(t.db, D6), habit.id);
    expect(onDay6.streak).toBe(0);
    expect(onDay6.nextBonusPct).toBe(100);

    await setHabitArchived(ctxAt(t.db, D2), { id: habit.id, archived: true });
    expect(await listHabits(ctxAt(t.db, D2))).toHaveLength(0);
    expect(await listHabits(ctxAt(t.db, D2), { includeArchived: true })).toHaveLength(1);
  });
});
