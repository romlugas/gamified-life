import { describe, expect, it } from "vitest";
import {
  DEFAULT_CONFIG as C,
  habitReward,
  loginReward,
  questReward,
  skillReward,
  taskReward,
  type ActionDifficulty,
  type TaskDifficulty,
} from "./index";

const habit = (
  difficulty: ActionDifficulty,
  streak: number,
  firstOfDay = true,
  habitExp = 50,
  habitGold = 5,
) => habitReward({ difficulty, habitExp, habitGold, streak, firstOfDay }, C);

describe("spec §11 vectors", () => {
  it("habit Normal, streak 1", () => {
    expect(habit("NORMAL", 1)).toEqual({ exp: 50, gold: 5, statPoints: 1 });
  });
  it("habit Normal, streak 5 (bonus 120 %)", () => {
    expect(habit("NORMAL", 5)).toMatchObject({ exp: 60, gold: 6 });
  });
  it("habit Hard, streak 11 (150 % x 150 %)", () => {
    expect(habit("HARD", 11)).toMatchObject({ exp: 113, gold: 11 });
  });
  it("repeatable habit, 2nd execution of the day", () => {
    expect(habit("NORMAL", 1, false)).toEqual({ exp: 50, gold: 5, statPoints: 0 });
  });
  it("task Focus, 100 EXP", () => {
    expect(taskReward({ difficulty: "FOCUS", taskExp: 100 }, C)).toEqual({
      exp: 200,
      gold: 20,
      statPoints: 3,
    });
  });
  it("task Easy, 100 EXP", () => {
    expect(taskReward({ difficulty: "EASY", taskExp: 100 }, C)).toEqual({
      exp: 50,
      gold: 5,
      statPoints: 1,
    });
  });
  it("quest Hard, 500 EXP", () => {
    expect(questReward({ difficulty: "HARD", questExp: 500 }, C)).toEqual({
      exp: 750,
      gold: 75,
      statPoints: 8,
    });
  });
  it("skill God Mode, 1000 EXP", () => {
    expect(skillReward({ difficulty: "GOD_MODE", skillExp: 1000 }, C)).toEqual({
      exp: 2500,
      gold: 250,
      statPoints: 25,
    });
  });
  it.each([
    [1, 20, 10],
    [7, 32, 16],
    [15, 40, 20],
  ])("login day %i", (streak, exp, gold) => {
    expect(loginReward({ loginExp: 20, baseGold: 10, streak }, C)).toEqual({
      exp,
      gold,
      statPoints: 0,
    });
  });
});

describe("difficulty tables (spec §4, §5)", () => {
  it.each([
    ["EASY", 25, 3], // 2.5 Gold rounds up
    ["NORMAL", 50, 5],
    ["HARD", 75, 8], // 7.5 Gold rounds up
    ["GOD_MODE", 125, 13], // 12.5 Gold rounds up
  ] as [ActionDifficulty, number, number][])("habit %s", (difficulty, exp, gold) => {
    expect(habit(difficulty, 1)).toMatchObject({ exp, gold });
  });

  it.each([
    ["EASY", 50, 5, 1],
    ["MEDIUM", 100, 10, 1],
    ["HARD", 150, 15, 2],
    ["FOCUS", 200, 20, 3],
  ] as [TaskDifficulty, number, number, number][])(
    "task %s",
    (difficulty, exp, gold, statPoints) => {
      expect(taskReward({ difficulty, taskExp: 100 }, C)).toEqual({ exp, gold, statPoints });
    },
  );

  it.each([
    ["EASY", 250, 25, 3],
    ["NORMAL", 500, 50, 5],
    ["HARD", 750, 75, 8],
    ["GOD_MODE", 1250, 125, 12],
  ] as [ActionDifficulty, number, number, number][])(
    "quest %s",
    (difficulty, exp, gold, statPoints) => {
      expect(questReward({ difficulty, questExp: 500 }, C)).toEqual({ exp, gold, statPoints });
    },
  );

  it.each([
    ["EASY", 500, 50, 5],
    ["NORMAL", 1000, 100, 10],
    ["HARD", 1500, 150, 15],
    ["GOD_MODE", 2500, 250, 25],
  ] as [ActionDifficulty, number, number, number][])(
    "skill %s",
    (difficulty, exp, gold, statPoints) => {
      expect(skillReward({ difficulty, skillExp: 1000 }, C)).toEqual({ exp, gold, statPoints });
    },
  );
});

describe("rounding (spec §1)", () => {
  it("rounds once, after all multipliers", () => {
    // 5 gold x 150 % x 150 % = 11.25: rounding step by step (7.5 -> 8, 12) would differ.
    expect(habit("HARD", 11).gold).toBe(11);
    // 50 EXP x 150 % x 150 % = 112.5 -> 113.
    expect(habit("HARD", 11).exp).toBe(113);
  });

  it("uses the task base Gold, rounded once, before the difficulty (spec §5)", () => {
    // baseGold(55) = roundHalfUp(5.5) = 6; Easy: roundHalfUp(6 x 50 %) = 3.
    expect(taskReward({ difficulty: "EASY", taskExp: 55 }, C)).toMatchObject({ exp: 28, gold: 3 });
  });

  it("returns integers for every combination", () => {
    for (const streak of [1, 2, 3, 7, 11, 40]) {
      for (const difficulty of ["EASY", "NORMAL", "HARD", "GOD_MODE"] as const) {
        const r = habit(difficulty, streak, true, 37, 13);
        expect(Number.isInteger(r.exp) && Number.isInteger(r.gold)).toBe(true);
      }
    }
  });

  it("handles zero and maximum base values", () => {
    expect(habit("GOD_MODE", 11, true, 0, 0)).toEqual({ exp: 0, gold: 0, statPoints: 1 });
    expect(taskReward({ difficulty: "FOCUS", taskExp: 100_000 }, C)).toMatchObject({
      exp: 200_000,
      gold: 20_000,
    });
    expect(habit("GOD_MODE", 11, true, 100_000, 100_000)).toMatchObject({
      exp: 375_000,
      gold: 375_000,
    });
  });
});

describe("input validation", () => {
  it("rejects negative, fractional and non-finite base values", () => {
    expect(() => taskReward({ difficulty: "EASY", taskExp: -1 }, C)).toThrow(RangeError);
    expect(() => questReward({ difficulty: "EASY", questExp: 1.5 }, C)).toThrow(RangeError);
    expect(() => skillReward({ difficulty: "EASY", skillExp: Number.NaN }, C)).toThrow(RangeError);
    expect(() => habit("EASY", 1, true, -5, 5)).toThrow(RangeError);
    expect(() => habit("EASY", 1, true, 5, -5)).toThrow(RangeError);
    expect(() => loginReward({ loginExp: -1, baseGold: 10, streak: 1 }, C)).toThrow(RangeError);
    expect(() => loginReward({ loginExp: 20, baseGold: -1, streak: 1 }, C)).toThrow(RangeError);
  });

  it("rejects an unknown difficulty", () => {
    expect(() => taskReward({ difficulty: "NORMAL" as TaskDifficulty, taskExp: 100 }, C)).toThrow(
      /Unknown difficulty/,
    );
  });

  it("rejects an invalid streak", () => {
    expect(() => habit("NORMAL", 0)).toThrow(RangeError);
    expect(() => loginReward({ loginExp: 20, baseGold: 10, streak: 0 }, C)).toThrow(RangeError);
  });
});

describe("custom configuration", () => {
  it("uses the config it is given", () => {
    const config = {
      ...C,
      goldPerExpPct: 20,
      actionDifficultyPct: { ...C.actionDifficultyPct, NORMAL: 120 },
    };
    expect(questReward({ difficulty: "NORMAL", questExp: 500 }, config)).toMatchObject({
      exp: 600,
      gold: 120,
    });
  });
});
