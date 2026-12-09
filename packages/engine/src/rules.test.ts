import { describe, expect, it } from "vitest";
import {
  DEFAULT_CONFIG as C,
  applyEarn,
  checkCompletion,
  checkHabitExecution,
  checkLoginClaim,
  checkPurchase,
  checkStatUpgrade,
  checkUndo,
  statUpgradeCost,
  type PlayerState,
  type Reward,
} from "./index";

const state = (totalExp: number, areas: PlayerState["areas"] = {}): PlayerState => ({
  totalExp,
  gold: 0,
  statPoints: 0,
  areas,
});
const exp = (n: number): Reward => ({ exp: n, gold: 0, statPoints: 0 });

describe("statUpgradeCost (spec §7)", () => {
  it.each([
    [0, 1],
    [4, 1],
    [5, 2],
    [99, 20],
  ])("level %i costs %i", (level, cost) => {
    expect(statUpgradeCost(level, C)).toBe(cost);
  });

  it("costs 1,050 points from 0 to 100", () => {
    let total = 0;
    for (let level = 0; level < 100; level++) total += statUpgradeCost(level, C);
    expect(total).toBe(1050);
  });

  it("rejects levels outside 0 to 99", () => {
    expect(() => statUpgradeCost(-1, C)).toThrow(RangeError);
    expect(() => statUpgradeCost(100, C)).toThrow(RangeError);
    expect(() => statUpgradeCost(2.5, C)).toThrow(RangeError);
  });
});

describe("checkStatUpgrade", () => {
  it("returns the cost when affordable", () => {
    expect(checkStatUpgrade(2, 5, C)).toEqual({ ok: true, cost: 2 });
    expect(checkStatUpgrade(20, 99, C)).toEqual({ ok: true, cost: 20 });
  });
  it("refuses when the wallet is too low", () => {
    expect(checkStatUpgrade(1, 5, C)).toEqual({ ok: false, error: "INSUFFICIENT_STAT_POINTS" });
    expect(checkStatUpgrade(-3, 0, C)).toEqual({ ok: false, error: "INSUFFICIENT_STAT_POINTS" });
  });
  it("refuses at the maximum level, whatever the wallet", () => {
    expect(checkStatUpgrade(9999, 100, C)).toEqual({ ok: false, error: "MAX_LEVEL" });
  });
});

describe("checkPurchase (spec §7)", () => {
  it("refuses 300 Gold item with 299 Gold", () => {
    expect(checkPurchase(299, 300, false, false)).toEqual({
      ok: false,
      error: "INSUFFICIENT_GOLD",
    });
  });
  it("accepts when gold >= price", () => {
    expect(checkPurchase(300, 300, false, false)).toEqual({ ok: true });
    expect(checkPurchase(0, 0, false, false)).toEqual({ ok: true });
  });
  it("refuses a second purchase of a non-repeatable item", () => {
    expect(checkPurchase(1000, 300, true, false)).toEqual({ ok: false, error: "ALREADY_CLAIMED" });
  });
  it("allows a repeatable item again", () => {
    expect(checkPurchase(1000, 300, true, true)).toEqual({ ok: true });
  });
  it("refuses a negative balance (after a reversal)", () => {
    expect(checkPurchase(-10, 5, false, true)).toEqual({ ok: false, error: "INSUFFICIENT_GOLD" });
  });
});

describe("action rules (spec §7)", () => {
  it("habit execution", () => {
    expect(checkHabitExecution({ archived: true, repeatable: true, doneToday: false })).toEqual({
      ok: false,
      error: "ARCHIVED",
    });
    expect(checkHabitExecution({ archived: false, repeatable: false, doneToday: true })).toEqual({
      ok: false,
      error: "ALREADY_DONE_TODAY",
    });
    expect(checkHabitExecution({ archived: false, repeatable: false, doneToday: false })).toEqual({
      ok: true,
    });
    expect(checkHabitExecution({ archived: false, repeatable: true, doneToday: true })).toEqual({
      ok: true,
    });
  });
  it("undo window", () => {
    expect(checkUndo("2026-12-09", "2026-12-09")).toEqual({ ok: true });
    expect(checkUndo("2026-12-08", "2026-12-09")).toEqual({
      ok: false,
      error: "UNDO_WINDOW_CLOSED",
    });
  });
  it("completion", () => {
    expect(checkCompletion(false)).toEqual({ ok: true });
    expect(checkCompletion(true)).toEqual({ ok: false, error: "ALREADY_COMPLETED" });
  });
  it("login claim", () => {
    expect(checkLoginClaim(null, "2026-12-09")).toEqual({ ok: true });
    expect(checkLoginClaim("2026-12-08", "2026-12-09")).toEqual({ ok: true });
    expect(checkLoginClaim("2026-12-09", "2026-12-09")).toEqual({
      ok: false,
      error: "ALREADY_CLAIMED_TODAY",
    });
    // A last login day in the future (clock or time zone change) still blocks a second claim.
    expect(checkLoginClaim("2026-12-10", "2026-12-09")).toEqual({
      ok: false,
      error: "ALREADY_CLAIMED_TODAY",
    });
  });
});

describe("applyEarn (spec §8, §11)", () => {
  it("player at 400 EXP gains 50: LEVEL_UP 4 -> 5 and RANK_UP 1 -> 2", () => {
    const { state: next, events } = applyEarn(state(400), exp(50), null, C);
    expect(next.totalExp).toBe(450);
    expect(events).toEqual([
      { type: "EXP_GAINED", amount: 50 },
      { type: "LEVEL_UP", scope: "player", from: 4, to: 5 },
      { type: "RANK_UP", from: 1, to: 2, name: "Apprenti" },
    ]);
  });

  it("player at 0 EXP gains 3,000: one LEVEL_UP 1 -> 10, RANK_UP 1 -> 3", () => {
    const { events } = applyEarn(state(0), exp(3000), null, C);
    expect(events.filter((e) => e.type === "LEVEL_UP")).toEqual([
      { type: "LEVEL_UP", scope: "player", from: 1, to: 10 },
    ]);
    expect(events.filter((e) => e.type === "RANK_UP")).toEqual([
      { type: "RANK_UP", from: 1, to: 3, name: "Aventurier" },
    ]);
  });

  it("emits no level event without a level change, and no RANK_UP inside a tier", () => {
    expect(applyEarn(state(0), exp(10), null, C).events).toEqual([
      { type: "EXP_GAINED", amount: 10 },
    ]);
    // Level 5 (426) to level 6: same tier 2.
    const events = applyEarn(state(430), exp(300), null, C).events;
    expect(events.map((e) => e.type)).toEqual(["EXP_GAINED", "LEVEL_UP"]);
  });

  it("orders gains, then player level and rank, then area level", () => {
    const reward: Reward = { exp: 3000, gold: 40, statPoints: 2 };
    const { state: next, events } = applyEarn(state(0, { a1: { exp: 0 } }), reward, "a1", C);
    expect(events).toEqual([
      { type: "EXP_GAINED", amount: 3000, areaId: "a1" },
      { type: "GOLD_GAINED", amount: 40 },
      { type: "STAT_POINTS_GAINED", amount: 2 },
      { type: "LEVEL_UP", scope: "player", from: 1, to: 10 },
      { type: "RANK_UP", from: 1, to: 3, name: "Aventurier" },
      { type: "LEVEL_UP", scope: "area", areaId: "a1", from: 1, to: 14 },
    ]);
    expect(next).toEqual({ totalExp: 3000, gold: 40, statPoints: 2, areas: { a1: { exp: 3000 } } });
  });

  it("levels up an area that has no entry yet", () => {
    const { state: next, events } = applyEarn(state(0), exp(10), "new", C);
    expect(next.areas).toEqual({ new: { exp: 10 } });
    expect(events).toContainEqual({
      type: "LEVEL_UP",
      scope: "area",
      areaId: "new",
      from: 1,
      to: 2,
    });
  });

  it("does not touch areas without an area id", () => {
    const { state: next } = applyEarn(state(0, { a1: { exp: 5 } }), exp(10), null, C);
    expect(next.areas).toEqual({ a1: { exp: 5 } });
  });

  it("does not mutate its input", () => {
    const input = state(400, { a1: { exp: 5 } });
    const snapshot = structuredClone(input);
    applyEarn(input, { exp: 50, gold: 5, statPoints: 1 }, "a1", C);
    expect(input).toEqual(snapshot);
  });

  it("emits only the gain events that are positive", () => {
    expect(applyEarn(state(0), { exp: 0, gold: 7, statPoints: 0 }, null, C).events).toEqual([
      { type: "GOLD_GAINED", amount: 7 },
    ]);
    expect(applyEarn(state(0), { exp: 0, gold: 0, statPoints: 0 }, null, C).events).toEqual([]);
  });

  it("applies negative amounts silently: no level-up on a reversal or a manual decrease", () => {
    const start: PlayerState = {
      totalExp: 450,
      gold: 10,
      statPoints: 1,
      areas: { a1: { exp: 100 } },
    };
    const { state: next, events } = applyEarn(
      start,
      { exp: -50, gold: -20, statPoints: -1 },
      "a1",
      C,
    );
    expect(events).toEqual([]);
    expect(next).toEqual({ totalExp: 400, gold: -10, statPoints: 0, areas: { a1: { exp: 50 } } });
  });
});

describe("package entry point", () => {
  it("keeps the scaffold's ENGINE_NAME export", async () => {
    const mod = await import("./index");
    expect(mod.ENGINE_NAME).toBe("Gamified Life engine");
  });
});
