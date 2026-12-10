import { describe, expect, it } from "vitest";
import { MAX_STALLS, STALL_SPACING, clampPan, panLimit, sortStalls, stallPositions, stallState } from "./market-layout";

describe("stallState", () => {
  it("is purchased when the item can no longer be bought, whatever the gold", () => {
    expect(stallState({ available: false }, 10_000, 100)).toBe("purchased");
  });
  it("is available when the gold covers the price exactly", () => {
    expect(stallState({ available: true }, 100, 100)).toBe("available");
  });
  it("is locked when the gold is short, including a negative balance", () => {
    expect(stallState({ available: true }, 99, 100)).toBe("locked");
    expect(stallState({ available: true }, -40, 0)).toBe("locked");
  });
});

describe("sortStalls", () => {
  it("sorts by price and keeps the order of equal prices", () => {
    const out = sortStalls([{ id: "a", price: 50 }, { id: "b", price: 10 }, { id: "c", price: 50 }, { id: "d", price: 10 }]);
    expect(out.map((i) => i.id)).toEqual(["b", "d", "a", "c"]);
  });
  it("caps the street at 16 stalls", () => {
    const items = Array.from({ length: 30 }, (_, i) => ({ price: 30 - i }));
    expect(sortStalls(items)).toHaveLength(MAX_STALLS);
    expect(sortStalls(items)[0]!.price).toBe(1);
  });
});

describe("stallPositions", () => {
  it("centres the street on x = 0", () => {
    const p = stallPositions(4);
    expect(p[0]!.x).toBeCloseTo(-p[3]!.x);
    expect(p[1]!.x - p[0]!.x).toBeCloseTo(STALL_SPACING);
  });
  it("handles zero and one stall", () => {
    expect(stallPositions(0)).toEqual([]);
    expect(stallPositions(1)[0]).toEqual({ x: 0, z: -0, yaw: -0 });
  });
});

describe("pan", () => {
  it("does not allow any pan when the street fits the view", () => {
    expect(panLimit(2, 8)).toBe(0);
  });
  it("allows the overflow on each side", () => {
    expect(panLimit(16, 5)).toBeCloseTo(7.5 * STALL_SPACING + STALL_SPACING / 2 - 5);
  });
  it("clamps", () => {
    expect(clampPan(9, 4)).toBe(4);
    expect(clampPan(-9, 4)).toBe(-4);
    expect(clampPan(1, 4)).toBe(1);
  });
});
