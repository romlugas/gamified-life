import { describe, expect, it } from "vitest";
import type { DomainEvent } from "@gamified-life/engine";
import { coinCount, flameHeight, flameMaxed, planEffects } from "./effects";

describe("planEffects", () => {
  it("returns nothing for unrelated events", () => {
    expect(planEffects([{ type: "GOLD_SPENT", amount: 5 }, { type: "REVERSED", transactionId: "t" }])).toEqual([]);
  });

  it("orders gains, levels, then streaks and merges duplicates", () => {
    const events: DomainEvent[] = [
      { type: "STREAK_UPDATED", kind: "login", streak: 4, bonusPct: 4 },
      { type: "LEVEL_UP", scope: "player", from: 1, to: 2 },
      { type: "LEVEL_UP", scope: "player", from: 2, to: 3 },
      { type: "GOLD_GAINED", amount: 10 },
      { type: "EXP_GAINED", amount: 20, areaId: "a1" },
      { type: "EXP_GAINED", amount: 5, areaId: "a1" },
      { type: "LEVEL_UP", scope: "area", areaId: "a1", from: 1, to: 2 },
    ];
    expect(planEffects(events).map((e) => e.kind)).toEqual(["exp", "gold", "area-level-up", "player-level-up", "streak-flare"]);
    expect(planEffects(events)[0]).toEqual({ kind: "exp", areaId: "a1", amount: 25 });
    expect(planEffects(events)[1]).toMatchObject({ kind: "gold", areaId: "a1", coins: 3 });
  });

  it("plays rank-up with the new tier and ignores habit streaks", () => {
    const out = planEffects([
      { type: "RANK_UP", from: 2, to: 3, name: "x" },
      { type: "STREAK_UPDATED", kind: "habit", habitId: "h", streak: 2, bonusPct: 0 },
    ]);
    expect(out).toEqual([{ kind: "rank-up", toTier: 3 }]);
  });

  it("a lost login streak wins over a flare", () => {
    const out = planEffects([
      { type: "STREAK_UPDATED", kind: "login", streak: 1, bonusPct: 0 },
      { type: "STREAK_LOST", kind: "login", previous: 5 },
    ]);
    expect(out).toEqual([{ kind: "streak-lost" }]);
  });
});

describe("coins and flame", () => {
  it("clamps coins between 3 and 20", () => {
    expect([coinCount(1), coinCount(50), coinCount(1000)]).toEqual([3, 10, 20]);
  });
  it("matches the streak steps", () => {
    expect([0, 1, 3, 7, 11].map(flameHeight)).toEqual([0, 0.25, 0.45, 0.7, 0.7]);
    expect([10, 11].map(flameMaxed)).toEqual([false, true]);
  });
});
