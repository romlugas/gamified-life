import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { createArea, setAreaManualExp } from "./areas";
import { claimDailyLogin } from "./login";
import { createHabit, executeHabit, undoHabit } from "./habits";
import { buyMarketItem, createMarketItem } from "./market";
import { completeTask, createTask, reopenTask } from "./tasks";
import { listTransactions } from "./transactions";
import { ctxAt, expectCode, grantGold, resetGame } from "./testing";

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

/** Three days of activity: a habit, a login, a task, a purchase, a manual adjustment, a reopen. */
async function history() {
  const sante = (await createArea(ctxAt(t.db, D1), { name: "Santé" })).data;
  const esprit = (await createArea(ctxAt(t.db, D1), { name: "Esprit" })).data;
  const habit = (await createHabit(ctxAt(t.db, D1), { name: "Courir", lifeAreaId: sante.id })).data;
  await executeHabit(ctxAt(t.db, D1), habit.id); // +50 EXP +5 Gold +1 SP (santé)
  await claimDailyLogin(ctxAt(t.db, D1)); // +20 EXP +10 Gold
  const task = (await createTask(ctxAt(t.db, D2), { title: "Lire", lifeAreaId: esprit.id })).data;
  await completeTask(ctxAt(t.db, D2), task.id); // +100 EXP +10 Gold +1 SP (esprit)
  const item = (await createMarketItem(ctxAt(t.db, D2), { name: "Café", price: 15 })).data;
  await buyMarketItem(ctxAt(t.db, D2), item.id); // -15 Gold
  await setAreaManualExp(ctxAt(t.db, D3), { id: esprit.id, manualExp: 30 }); // +30 EXP (esprit)
  await reopenTask(ctxAt(t.db, D3), { id: task.id }); // -100 EXP -10 Gold -1 SP (esprit)
  return { sante, esprit, habit, task, item };
}

describe("listTransactions", () => {
  it("returns every row, newest first, with the totals of the whole ledger", async () => {
    await history();
    const page = await listTransactions(ctxAt(t.db, D3));
    expect(page.items).toHaveLength(6);
    expect(page.nextCursor).toBeNull();
    expect(page.items.map((i) => i.source).sort()).toEqual([
      "ADJUSTMENT",
      "HABIT",
      "LOGIN",
      "MARKET",
      "TASK",
      "TASK",
    ]);
    // Sorted from the newest.
    const stamps = page.items.map((i) => i.createdAt);
    expect([...stamps].sort().reverse()).toEqual(stamps);
    // EXP: 50 + 20 + 100 + 30 - 100 = 100. Gold in: 5 + 10 + 10 - 10 = 15. Gold out: 15. SP: 1 + 1 - 1.
    expect(page.totals).toEqual({ count: 6, exp: 100, goldIn: 15, goldOut: 15, statPoints: 1 });
  });

  it("describes each row: area name, reversal links and the reversed flag", async () => {
    const { task, esprit } = await history();
    const rows = (await listTransactions(ctxAt(t.db, D3))).items;
    const reversal = rows.find((r) => r.reversalOfId !== null);
    const original = rows.find((r) => r.sourceId === task.id && r.reversalOfId === null);
    expect(reversal).toMatchObject({
      source: "TASK",
      exp: -100,
      gold: -10,
      statPoints: -1,
      lifeAreaName: "Esprit",
      lifeAreaId: esprit.id,
      reversed: false,
    });
    expect(original).toMatchObject({ reversed: true, exp: 100, gameDay: "2026-12-10" });
    expect(reversal?.reversalOfId).toBe(original?.id);
    const login = rows.find((r) => r.source === "LOGIN");
    expect(login).toMatchObject({ lifeAreaId: null, lifeAreaName: null, gameDay: "2026-12-09" });
  });

  it("filters by source, area, direction and sourceId, and the totals follow the filters", async () => {
    const { sante, esprit, habit } = await history();
    const ctx = ctxAt(t.db, D3);

    const tasks = await listTransactions(ctx, { source: "TASK" });
    expect(tasks.items).toHaveLength(2);
    expect(tasks.totals).toEqual({ count: 2, exp: 0, goldIn: 0, goldOut: 0, statPoints: 0 });

    const inEsprit = await listTransactions(ctx, { lifeAreaId: esprit.id });
    expect(inEsprit.totals).toMatchObject({ count: 3, exp: 30 });

    const inSante = await listTransactions(ctx, { lifeAreaId: sante.id });
    expect(inSante.totals).toEqual({ count: 1, exp: 50, goldIn: 5, goldOut: 0, statPoints: 1 });

    const spent = await listTransactions(ctx, { direction: "SPEND" });
    expect(spent.items.map((i) => i.source)).toEqual(["MARKET"]);
    expect(spent.totals).toEqual({ count: 1, exp: 0, goldIn: 0, goldOut: 15, statPoints: 0 });

    const earned = await listTransactions(ctx, { direction: "EARN" });
    expect(earned.totals).toMatchObject({ count: 5, goldOut: 0, goldIn: 15 });

    const byHabit = await listTransactions(ctx, { source: "HABIT", sourceId: habit.id });
    expect(byHabit.items).toHaveLength(1);
    expect(await listTransactions(ctx, { sourceId: "nope" })).toMatchObject({
      items: [],
      totals: { count: 0, exp: 0, goldIn: 0, goldOut: 0, statPoints: 0 },
    });
  });

  it("filters by a game-day range, both ends included", async () => {
    await history();
    const ctx = ctxAt(t.db, D3);
    const day2 = await listTransactions(ctx, { from: "2026-12-10", to: "2026-12-10" });
    expect(day2.items.map((i) => i.gameDay)).toEqual(["2026-12-10", "2026-12-10"]);
    expect(day2.totals).toEqual({ count: 2, exp: 100, goldIn: 10, goldOut: 15, statPoints: 1 });
    expect((await listTransactions(ctx, { from: "2026-12-10" })).totals.count).toBe(4);
    expect((await listTransactions(ctx, { to: "2026-12-09" })).totals.count).toBe(2);
    await expectCode(listTransactions(ctx, { from: "2026-12-11", to: "2026-12-10" }), "VALIDATION");
    await expectCode(listTransactions(ctx, { from: "10/12/2026" }), "VALIDATION");
    await expectCode(listTransactions(ctx, { from: "2026-13-45" }), "VALIDATION");
  });

  it("paginates with a cursor and keeps the totals of the whole filter on every page", async () => {
    await history();
    const ctx = ctxAt(t.db, D3);
    const first = await listTransactions(ctx, { limit: 4 });
    expect(first.items).toHaveLength(4);
    expect(first.nextCursor).toBe(first.items[3]?.id);
    const second = await listTransactions(ctx, { limit: 4, cursor: first.nextCursor ?? "" });
    expect(second.items).toHaveLength(2);
    expect(second.nextCursor).toBeNull();
    expect(second.totals).toEqual(first.totals);
    const ids = [...first.items, ...second.items].map((i) => i.id);
    expect(new Set(ids).size).toBe(6);
    expect(ids).toEqual((await listTransactions(ctx, { limit: 100 })).items.map((i) => i.id));
  });

  it("an undone habit shows its reversal row and the reversed flag", async () => {
    const { habit } = await history();
    // Same game day as the execution: the undo window is open.
    await undoHabit(ctxAt(t.db, D1), habit.id);
    const page = await listTransactions(ctxAt(t.db, D3), { source: "HABIT" });
    expect(page.items).toHaveLength(2);
    const reversal = page.items.find((i) => i.reversalOfId !== null);
    const original = page.items.find((i) => i.reversalOfId === null);
    expect(original?.reversed).toBe(true);
    expect(reversal).toMatchObject({ exp: -50, gold: -5, statPoints: -1, reversed: false });
    expect(page.totals).toMatchObject({ exp: 0, goldIn: 0, statPoints: 0 });
  });

  it("validates its input", async () => {
    const ctx = ctxAt(t.db, D3);
    await expectCode(listTransactions(ctx, { limit: 0 }), "VALIDATION");
    await expectCode(listTransactions(ctx, { limit: 101 }), "VALIDATION");
    await expectCode(listTransactions(ctx, { source: "NOPE" } as never), "VALIDATION");
    await expectCode(listTransactions(ctx, { direction: "SIDEWAYS" } as never), "VALIDATION");
    await expectCode(listTransactions(ctx, { extra: 1 } as never), "VALIDATION");
    expect((await listTransactions(ctx)).items).toEqual([]);
    await grantGold(t.db, 5);
    expect((await listTransactions(ctx)).totals).toMatchObject({ count: 1, goldIn: 5 });
  });
});
