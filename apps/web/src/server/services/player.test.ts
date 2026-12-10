import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AVATAR_ID } from "../seed";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { createArea, setAreaManualExp } from "./areas";
import { createHabit, executeHabit } from "./habits";
import { recomputeTotals } from "./ledger";
import { claimDailyLogin } from "./login";
import { getDashboard, updateAvatar } from "./player";
import { ctxAt, errorOf, expectCode, resetGame } from "./testing";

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

describe("claimDailyLogin", () => {
  it("gives the base reward on day 1: ledger row, notification, totals, streak", async () => {
    const { data, events } = await claimDailyLogin(ctxAt(t.db, day(9)));
    expect(data).toMatchObject({
      streak: 1,
      bonusPct: 100,
      reward: { exp: 20, gold: 10, statPoints: 0 },
    });

    const row = await t.db.transaction.findFirstOrThrow();
    expect(row).toMatchObject({
      source: "LOGIN",
      lifeAreaId: null,
      exp: 20,
      gold: 10,
      statPoints: 0,
      gameDay: "2026-12-09",
    });
    expect(await t.db.notification.findFirstOrThrow({ where: { kind: "LOGIN" } })).toMatchObject({
      exp: 20,
      gold: 10,
      transactionId: row.id,
    });
    expect(await avatar()).toMatchObject({
      totalExp: 20,
      gold: 10,
      statPoints: 0,
      loginStreak: 1,
      lastLoginDay: "2026-12-09",
    });
    expect(events).toContainEqual({
      type: "STREAK_UPDATED",
      kind: "login",
      streak: 1,
      bonusPct: 100,
    });
    expect(events.at(-1)?.type).toBe("STREAK_UPDATED");
  });

  it("refuses a second claim on the same game day", async () => {
    await claimDailyLogin(ctxAt(t.db, day(9)));
    await expectCode(claimDailyLogin(ctxAt(t.db, day(9))), "ALREADY_CLAIMED_TODAY");
    expect(await t.db.transaction.count()).toBe(1);
    expect((await avatar()).totalExp).toBe(20);
  });

  it("lets only one of two concurrent claims through", async () => {
    const results = await Promise.allSettled([
      claimDailyLogin(ctxAt(t.db, day(9))),
      claimDailyLogin(ctxAt(t.db, day(9))),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await t.db.transaction.count()).toBe(1);
  });

  it("grows the bonus with the streak (spec §11: day 7 = +32 EXP +16 Gold)", async () => {
    for (let d = 9; d <= 14; d++) await claimDailyLogin(ctxAt(t.db, day(d)));
    const seventh = await claimDailyLogin(ctxAt(t.db, day(15)));
    expect(seventh.data).toMatchObject({ streak: 7, bonusPct: 160, reward: { exp: 32, gold: 16 } });
  });

  it("restarts at day 1 after a missed day", async () => {
    await claimDailyLogin(ctxAt(t.db, day(9)));
    await claimDailyLogin(ctxAt(t.db, day(10)));
    const after = await claimDailyLogin(ctxAt(t.db, day(12)));
    expect(after.data.streak).toBe(1);
    expect((await avatar()).loginStreak).toBe(1);
  });

  it("uses the avatar's own login EXP and Gold", async () => {
    await updateAvatar(ctxAt(t.db, day(9)), { loginExp: 100, baseGold: 30 });
    const { data } = await claimDailyLogin(ctxAt(t.db, day(9)));
    expect(data.reward).toEqual({ exp: 100, gold: 30, statPoints: 0 });
  });
});

describe("getDashboard", () => {
  it("returns the avatar, level, rank, Gold, stat points and the login preview", async () => {
    const dash = await getDashboard(ctxAt(t.db, day(9)));
    expect(dash.today).toBe("2026-12-09");
    expect(dash.avatar).toEqual({
      name: "Héros",
      primaryColor: "#6366f1",
      secondaryColor: "#f59e0b",
      loginExp: 20,
      baseGold: 10,
    });
    expect(dash.player).toMatchObject({
      level: 1,
      totalExp: 0,
      expIntoLevel: 0,
      expForNext: 25,
      progress: 0,
      expToday: 0,
      rank: { tier: 1, name: "Novice" },
      nextRank: { tier: 2, name: "Apprenti", minLevel: 5 },
      levelsToNextRank: 4,
    });
    expect(dash).toMatchObject({ gold: 0, statPoints: 0, areas: [], unreadNotifications: 0 });
    expect(dash.login).toEqual({
      streak: 0,
      lastLoginDay: null,
      claimedToday: false,
      nextStreak: 1,
      reward: { exp: 20, gold: 10, statPoints: 0 },
      bonusPct: 100,
    });
  });

  it("previews the reward of the streak the claim would reach", async () => {
    for (let d = 9; d <= 13; d++) await claimDailyLogin(ctxAt(t.db, day(d)));
    // Claimed on the 13th (streak 5). On the 14th the claim would reach 6: +50 % = 30 EXP, 15 Gold.
    const dash = await getDashboard(ctxAt(t.db, day(14)));
    expect(dash.login).toMatchObject({
      streak: 5,
      claimedToday: false,
      nextStreak: 6,
      bonusPct: 150,
    });
    expect(dash.login.reward).toEqual({ exp: 30, gold: 15, statPoints: 0 });
    // The same day as the claim: claimed, the preview already shows tomorrow's.
    const claimed = await getDashboard(ctxAt(t.db, day(13)));
    expect(claimed.login).toMatchObject({ streak: 5, claimedToday: true, nextStreak: 6 });
  });

  it("applies the 'today or yesterday' rule to the login streak without any rollover", async () => {
    await claimDailyLogin(ctxAt(t.db, day(9)));
    await claimDailyLogin(ctxAt(t.db, day(10)));
    expect((await getDashboard(ctxAt(t.db, day(11)))).login.streak).toBe(2);
    const later = await getDashboard(ctxAt(t.db, day(12)));
    expect(later.login).toMatchObject({ streak: 0, nextStreak: 1, bonusPct: 100 });
    // The cache still says 2 until the rollover runs.
    expect((await avatar()).loginStreak).toBe(2);
  });

  it("sums today's EXP per Life Area, net of manual changes, and lists areas in order", async () => {
    const ctx = ctxAt(t.db, day(9));
    const body = (await createArea(ctx, { name: "Corps", barColor: "#ef4444" })).data;
    const mind = (await createArea(ctx, { name: "Esprit" })).data;
    await createArea(ctx, { name: "Caché" });
    await t.db.lifeArea.updateMany({ where: { name: "Caché" }, data: { archived: true } });
    // Yesterday's rows do not count in "EXP today".
    await setAreaManualExp(ctxAt(t.db, day(8)), { id: body.id, manualExp: 10 });
    const run = (await createHabit(ctx, { name: "Courir", lifeAreaId: body.id })).data;
    const read = (await createHabit(ctx, { name: "Lire", lifeAreaId: mind.id, habitExp: 30 })).data;
    await executeHabit(ctx, run.id);
    await executeHabit(ctx, read.id);
    await setAreaManualExp(ctx, { id: mind.id, manualExp: 100 });
    await claimDailyLogin(ctx);

    const dash = await getDashboard(ctx);
    expect(dash.areas.map((a) => a.name)).toEqual(["Corps", "Esprit"]);
    const [bodyArea, mindArea] = dash.areas;
    expect(bodyArea).toMatchObject({
      id: body.id,
      expToday: 50,
      totalExp: 60,
      totalGold: 5,
      barColor: "#ef4444",
    });
    expect(mindArea).toMatchObject({ id: mind.id, expToday: 130, totalExp: 130, manualExp: 100 });
    expect(mindArea!.level).toBeGreaterThan(1);
    expect(mindArea!.progress).toBeGreaterThanOrEqual(0);
    expect(mindArea!.progress).toBeLessThan(1);
    // Player today: 50 + 30 + 100 + 20 login = 200 EXP (210 in total with yesterday's 10).
    expect(dash.player).toMatchObject({ totalExp: 210, expToday: 200, level: 3 });
    expect(dash.unreadNotifications).toBeGreaterThan(0);
  });

  it("fails clearly when the avatar was never seeded", async () => {
    await t.db.avatar.deleteMany();
    await expectCode(getDashboard(ctxAt(t.db, day(9))), "NOT_SET_UP");
  });
});

describe("updateAvatar", () => {
  it("updates any subset and validates colors and amounts", async () => {
    const { data } = await updateAvatar(ctxAt(t.db, day(9)), {
      name: "  Aria ",
      primaryColor: "#112233",
    });
    expect(data).toMatchObject({
      name: "Aria",
      primaryColor: "#112233",
      secondaryColor: "#f59e0b",
    });
    await expectCode(updateAvatar(ctxAt(t.db, day(9)), { primaryColor: "blue" }), "VALIDATION");
    await expectCode(updateAvatar(ctxAt(t.db, day(9)), { loginExp: -1 }), "VALIDATION");
    await expectCode(updateAvatar(ctxAt(t.db, day(9)), { baseGold: 100_001 }), "VALIDATION");
    await expectCode(updateAvatar(ctxAt(t.db, day(9)), {}), "VALIDATION");
    const unknown = await errorOf(updateAvatar(ctxAt(t.db, day(9)), { totalExp: 99999 } as never));
    expect(unknown.code).toBe("VALIDATION");
    expect((await avatar()).totalExp).toBe(0);
  });
});

describe("recomputeTotals", () => {
  it("rebuilds drifted totals and streaks from the ledger and the logs", async () => {
    const ctx = ctxAt(t.db, day(9));
    const area = (await createArea(ctx, { name: "Corps" })).data;
    const habit = (await createHabit(ctx, { name: "Courir", lifeAreaId: area.id })).data;
    await claimDailyLogin(ctx);
    await executeHabit(ctx, habit.id);
    await t.db.avatar.update({
      where: { id: AVATAR_ID },
      data: { totalExp: 9999, gold: -3, statPoints: 8, loginStreak: 7 },
    });
    await t.db.lifeArea.update({ where: { id: area.id }, data: { totalExp: 1, totalGold: 500 } });
    await t.db.habit.update({ where: { id: habit.id }, data: { streak: 40 } });
    // A stat upgrade already paid 1 point (Services 2/2 writes these rows).
    const stat = await t.db.statAttribute.findFirstOrThrow();
    await t.db.statTransaction.create({
      data: { attributeId: stat.id, fromLevel: 0, toLevel: 1, cost: 1 },
    });

    expect(await recomputeTotals(ctx)).toEqual({
      avatarChanged: true,
      areasChanged: 1,
      habitsChanged: 1,
    });
    expect(await avatar()).toMatchObject({
      totalExp: 70,
      gold: 15,
      statPoints: 0,
      loginStreak: 1,
      lastLoginDay: "2026-12-09",
    });
    expect(await t.db.lifeArea.findUniqueOrThrow({ where: { id: area.id } })).toMatchObject({
      totalExp: 50,
      totalGold: 5,
    });
    expect((await t.db.habit.findUniqueOrThrow({ where: { id: habit.id } })).streak).toBe(1);
    // Idempotent.
    expect(await recomputeTotals(ctx)).toEqual({
      avatarChanged: false,
      areasChanged: 0,
      habitsChanged: 0,
    });
  });
});
