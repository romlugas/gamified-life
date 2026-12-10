import { describe, expect, it } from "vitest";
import {
  DEFAULT_CONFIG,
  cumulativeExp,
  expToNext,
  levelFromExp,
  rankForLevel,
  roundHalfUp,
  validateRanks,
} from "./index";

const { playerCurve, areaCurve, ranks } = DEFAULT_CONFIG;

// [level, expToNext, cumulativeExp] copied from spec §2.
const PLAYER_TABLE: [number, number, number][] = [
  [1, 25, 0],
  [2, 71, 25],
  [3, 130, 96],
  [4, 200, 226],
  [5, 280, 426],
  [10, 791, 2777],
  [15, 1452, 8001],
  [20, 2236, 16784],
  [25, 3125, 29703],
  [30, 4108, 47257],
  [40, 6325, 98049],
  [50, 8839, 172379],
  [65, 13101, 334105],
  [80, 17889, 563518],
  [100, 25000, 987533],
];

const AREA_TABLE: [number, number, number][] = [
  [1, 10, 0],
  [2, 28, 10],
  [5, 112, 170],
  [10, 316, 1110],
  [15, 581, 3200],
  [20, 894, 6714],
  [30, 1643, 18904],
  [40, 2530, 39222],
  [50, 3536, 68955],
];

describe("roundHalfUp", () => {
  it("rounds .5 up", () => {
    expect(roundHalfUp(112.5)).toBe(113);
    expect(roundHalfUp(11.25)).toBe(11);
    expect(roundHalfUp(0.5)).toBe(1);
    expect(roundHalfUp(2.4999)).toBe(2);
  });
});

describe.each([
  ["player", playerCurve, PLAYER_TABLE],
  ["area", areaCurve, AREA_TABLE],
])("%s curve (spec §2)", (_name, curve, table) => {
  it.each(table)("level %i: expToNext %i, cumulative %i", (level, toNext, cumulative) => {
    expect(expToNext(level, curve)).toBe(toNext);
    expect(cumulativeExp(level, curve)).toBe(cumulative);
  });

  it.each(table)("levelFromExp at the boundary of level %i", (level, toNext, cumulative) => {
    const atBoundary = levelFromExp(cumulative, curve);
    expect(atBoundary).toEqual({ level, expIntoLevel: 0, expForNext: toNext, progress: 0 });
    if (cumulative > 0) {
      const justBefore = levelFromExp(cumulative - 1, curve);
      expect(justBefore.level).toBe(level - 1);
      expect(justBefore.expIntoLevel + 1).toBe(justBefore.expForNext);
    }
  });
});

describe("levelFromExp", () => {
  it("matches the spec vectors", () => {
    expect(levelFromExp(2777, playerCurve).level).toBe(10);
    expect(levelFromExp(2776, playerCurve).level).toBe(9);
  });

  it("returns the progress inside the level", () => {
    const info = levelFromExp(25 + 71 / 2 + 0.5, playerCurve);
    expect(info.level).toBe(2);
    expect(info.expForNext).toBe(71);
    expect(info.progress).toBeCloseTo(0.5 + 0.5 / 71, 5);
    expect(info.progress).toBeGreaterThanOrEqual(0);
    expect(info.progress).toBeLessThan(1);
  });

  it("gives level 1 for zero and negative EXP", () => {
    expect(levelFromExp(0, playerCurve)).toEqual({
      level: 1,
      expIntoLevel: 0,
      expForNext: 25,
      progress: 0,
    });
    expect(levelFromExp(-500, playerCurve)).toEqual({
      level: 1,
      expIntoLevel: 0,
      expForNext: 25,
      progress: 0,
    });
  });

  it("has no level cap", () => {
    expect(levelFromExp(cumulativeExp(500, playerCurve), playerCurve).level).toBe(500);
  });

  it("rejects non-finite EXP", () => {
    expect(() => levelFromExp(Number.NaN, playerCurve)).toThrow(RangeError);
    expect(() => levelFromExp(Infinity, playerCurve)).toThrow(RangeError);
  });
});

describe("level argument checks", () => {
  it("rejects levels below 1 and non-integers", () => {
    expect(() => expToNext(0, playerCurve)).toThrow(RangeError);
    expect(() => expToNext(1.5, playerCurve)).toThrow(RangeError);
    expect(() => cumulativeExp(-1, playerCurve)).toThrow(RangeError);
  });
});

describe("rankForLevel (spec §3)", () => {
  // [level, expected tier]: each threshold and the level just below it.
  it.each([
    [1, 1],
    [4, 1],
    [5, 2],
    [9, 2],
    [10, 3],
    [14, 3],
    [15, 4],
    [19, 4],
    [20, 5],
    [29, 5],
    [30, 6],
    [39, 6],
    [40, 7],
    [49, 7],
    [50, 8],
    [64, 8],
    [65, 9],
    [79, 9],
    [80, 10],
    [500, 10],
  ])("level %i is tier %i", (level, tier) => {
    expect(rankForLevel(level, ranks).tier).toBe(tier);
  });

  it("seeds the French names", () => {
    expect(ranks.map((r) => r.name)).toEqual([
      "Novice",
      "Apprenti",
      "Aventurier",
      "Explorateur",
      "Vétéran",
      "Élite",
      "Champion",
      "Maître",
      "Grand maître",
      "Légende",
    ]);
  });

  it("works with custom, unsorted ranks", () => {
    const custom = [
      { tier: 2, name: "B", minLevel: 7 },
      { tier: 1, name: "A", minLevel: 1 },
    ];
    expect(rankForLevel(6, custom).name).toBe("A");
    expect(rankForLevel(7, custom).name).toBe("B");
  });

  it("falls back to the lowest tier when no threshold is reached", () => {
    expect(rankForLevel(1, [{ tier: 1, name: "A", minLevel: 3 }]).name).toBe("A");
  });

  it("rejects an empty table and a bad level", () => {
    expect(() => rankForLevel(1, [])).toThrow(RangeError);
    expect(() => rankForLevel(0, ranks)).toThrow(RangeError);
  });
});

describe("validateRanks", () => {
  it("accepts the default table", () => {
    expect(validateRanks(ranks)).toBeNull();
  });

  it("rejects an empty table", () => {
    expect(validateRanks([])).toMatch(/empty/);
  });

  it("rejects tier gaps", () => {
    expect(
      validateRanks([
        { tier: 1, name: "A", minLevel: 1 },
        { tier: 3, name: "C", minLevel: 5 },
      ]),
    ).toMatch(/gaps/);
  });

  it("requires tier 1 to start at level 1", () => {
    expect(validateRanks([{ tier: 1, name: "A", minLevel: 2 }])).toMatch(/level 1/);
  });

  it("requires strictly increasing thresholds", () => {
    expect(
      validateRanks([
        { tier: 1, name: "A", minLevel: 1 },
        { tier: 2, name: "B", minLevel: 1 },
      ]),
    ).toMatch(/greater/);
  });

  it("requires integer thresholds", () => {
    expect(
      validateRanks([
        { tier: 1, name: "A", minLevel: 1 },
        { tier: 2, name: "B", minLevel: 2.5 },
      ]),
    ).toMatch(/integer/);
  });
});

describe("DEFAULT_CONFIG", () => {
  it("is deeply frozen", () => {
    expect(Object.isFrozen(DEFAULT_CONFIG)).toBe(true);
    expect(Object.isFrozen(DEFAULT_CONFIG.ranks)).toBe(true);
    expect(Object.isFrozen(DEFAULT_CONFIG.ranks[0])).toBe(true);
  });
});
