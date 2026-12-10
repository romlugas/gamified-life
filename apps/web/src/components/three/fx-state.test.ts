import { describe, expect, it } from "vitest";
import { dolly, FxState, phase } from "./fx-state";

describe("FxState", () => {
  it("queues effects one after another with a 150 ms overlap", () => {
    const fx = new FxState();
    fx.push([{ kind: "player-level-up" }, { kind: "streak-flare", streak: 2 }], 1000);
    expect(fx.due(1000)).toEqual([{ kind: "player-level-up" }]);
    expect(fx.due(1000 + 1200 - 151)).toEqual([]);
    expect(fx.due(1000 + 1200 - 150)).toEqual([{ kind: "streak-flare", streak: 2 }]);
    expect(fx.pending).toBe(false);
  });

  it("records timestamps for the parts to animate from", () => {
    const fx = new FxState();
    fx.push([{ kind: "area-level-up", areaId: "a" }, { kind: "exp", areaId: "b", amount: 3 }], 50);
    fx.due(5000);
    expect(fx.areaLevelAt.get("a")).toBe(5000);
    expect(fx.expAt.get("b")).toBe(5000);
  });
});

describe("phase and dolly", () => {
  it("phase is null outside the effect", () => {
    expect(phase(0, 1000, 500)).toBe(0.5);
    expect(phase(0, 1000, 1000)).toBeNull();
    expect(phase(1000, 1000, 500)).toBeNull();
  });
  it("dollies in, holds and returns", () => {
    expect([null, 0, 0.125, 0.5, 0.875, 0.99].map((p) => Math.round(dolly(p) * 100) / 100)).toEqual([0, 0, 0.5, 1, 0.5, 0.04]);
  });
});

describe("FxState wake listener", () => {
  it("is called once per push with effects, never for an empty push", () => {
    const fx = new FxState();
    let calls = 0;
    fx.setWakeListener(() => { calls += 1; });
    fx.push([], 0);
    expect(calls).toBe(0);
    fx.push([{ kind: "gold", areaId: null, amount: 5, coins: 3 }], 0);
    expect(calls).toBe(1);
  });
});
