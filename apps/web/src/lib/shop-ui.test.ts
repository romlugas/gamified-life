import { describe, expect, it } from "vitest";
import { canAfford, filterMarketItems, goldProgress, levelProgress, missingGold, upgradeBlock } from "./shop-ui";

describe("shop-ui", () => {
  it("computes the missing gold and the affordability like the engine", () => {
    expect(missingGold(1840, 5000)).toBe(3160);
    expect(missingGold(100, 50)).toBe(0);
    expect(missingGold(-40, 300)).toBe(340);
    expect(canAfford(300, 300)).toBe(true);
    expect(canAfford(299, 300)).toBe(false);
    expect(canAfford(-1, 0)).toBe(false);
  });

  it("bounds the gold progress to 0..1", () => {
    expect(goldProgress(1840, 5000)).toBeCloseTo(0.368);
    expect(goldProgress(9000, 5000)).toBe(1);
    expect(goldProgress(-5, 100)).toBe(0);
    expect(goldProgress(0, 0)).toBe(1);
  });

  it("filters the Boutique tabs", () => {
    const items = [
      { id: "a", available: true, purchased: false },
      { id: "b", available: false, purchased: true },
      { id: "c", available: true, purchased: true }, // repeatable, bought once
    ];
    expect(filterMarketItems(items, "available").map((i) => i.id)).toEqual(["a", "c"]);
    expect(filterMarketItems(items, "purchased").map((i) => i.id)).toEqual(["b", "c"]);
    expect(filterMarketItems(items, "all")).toHaveLength(3);
  });

  it("explains why an upgrade is blocked", () => {
    expect(upgradeBlock({ nextCost: null }, 50)).toEqual({ reason: "max" });
    expect(upgradeBlock({ nextCost: 5 }, 4)).toEqual({ reason: "points", missing: 1 });
    expect(upgradeBlock({ nextCost: 5 }, 5)).toBeNull();
    expect(upgradeBlock({ nextCost: 1 }, -2)).toEqual({ reason: "points", missing: 3 });
  });

  it("levelProgress is level / max", () => {
    expect(levelProgress(12, 100)).toBe(0.12);
    expect(levelProgress(150, 100)).toBe(1);
  });
});
