import { DEFAULT_CONFIG } from "@gamified-life/engine";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_RANKS } from "../seed";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { loadEngineConfig, mergeEngineConfig } from "./config";
import { getDashboard } from "./player";
import {
  getAvatarCharacter,
  getAvatarStyle,
  getSettings,
  resetRanks,
  updateRanks,
  updateSettings,
} from "./settings";
import { completeTask, createTask } from "./tasks";
import { ctxAt, errorOf, expectCode, resetGame } from "./testing";

let t: TestDatabase;
beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(() => resetGame(t.db));

const ctx = () => ctxAt(t.db, "2026-12-10T10:00:00Z");
const ranks = (): Array<{ tier: number; name: string; minLevel: number }> =>
  DEFAULT_RANKS.map((r) => ({ ...r }));
const storedRanks = async () =>
  (await t.db.rank.findMany({ orderBy: { tier: "asc" } })).map((r) => [r.tier, r.name, r.minLevel]);

describe("getSettings / updateSettings", () => {
  it("returns the seeded defaults, the ranks, the effective engine and the clock", async () => {
    const settings = await getSettings(
      ctxAt(t.db, "2026-12-10T10:00:00Z", { timeZone: "Europe/Paris", dayStartHour: 4 }),
    );
    expect(settings).toMatchObject({
      theme: "dark",
      sceneMode: "auto",
      reducedMotion: "auto",
      confirmStatUpgrade: true,
      engineOverrides: {},
      clock: { timeZone: "Europe/Paris", dayStartHour: 4 },
    });
    expect(settings.ranks).toHaveLength(10);
    expect(settings.engine).toEqual(DEFAULT_CONFIG);
  });

  it("updates any subset and keeps the rest", async () => {
    const { data } = await updateSettings(ctx(), { theme: "cyberpunk", sceneMode: "off" });
    expect(data).toMatchObject({ theme: "cyberpunk", sceneMode: "off", reducedMotion: "auto" });
    expect((await updateSettings(ctx(), { reducedMotion: "on" })).data).toMatchObject({
      theme: "cyberpunk",
      reducedMotion: "on",
    });
    expect(
      (await updateSettings(ctx(), { confirmStatUpgrade: false })).data.confirmStatUpgrade,
    ).toBe(false);
    expect((await getSettings(ctx())).confirmStatUpgrade).toBe(false);
    for (const theme of ["dark", "light", "fantasy", "cyberpunk"] as const) {
      expect((await updateSettings(ctx(), { theme })).data.theme).toBe(theme);
    }
    for (const sceneMode of ["on", "off", "auto"] as const) {
      expect((await updateSettings(ctx(), { sceneMode })).data.sceneMode).toBe(sceneMode);
    }
  });

  it("refuses unknown values and keys, and an empty update, without writing", async () => {
    await expectCode(updateSettings(ctx(), { theme: "neon" as never }), "VALIDATION");
    await expectCode(updateSettings(ctx(), { sceneMode: "maybe" as never }), "VALIDATION");
    await expectCode(updateSettings(ctx(), { confirmStatUpgrade: "no" as never }), "VALIDATION");
    await expectCode(
      updateSettings(ctx(), { lastRolloverDay: "2026-01-01" } as never),
      "VALIDATION",
    );
    await expectCode(updateSettings(ctx(), {}), "VALIDATION");
    // A bad field cancels the whole update.
    await expectCode(
      updateSettings(ctx(), { theme: "light", sceneMode: "maybe" as never }),
      "VALIDATION",
    );
    expect((await getSettings(ctx())).theme).toBe("dark");
  });

  it("falls back to the defaults when a stored value is not valid", async () => {
    await t.db.setting.update({ where: { key: "theme" }, data: { value: "hacked" } });
    await t.db.setting.update({ where: { key: "confirmStatUpgrade" }, data: { value: "yes" } });
    expect(await getSettings(ctx())).toMatchObject({ theme: "dark", confirmStatUpgrade: true });
  });

  it("the seed has confirmStatUpgrade = true", async () => {
    expect(
      (await t.db.setting.findUniqueOrThrow({ where: { key: "confirmStatUpgrade" } })).value,
    ).toBe(true);
  });
});

describe("avatar.character", () => {
  it("is null while nothing is chosen", async () => {
    expect(await getAvatarCharacter(t.db)).toBeNull();
    expect((await getSettings(ctx())).avatarCharacter).toBeNull();
  });

  it("stores a valid id under the avatar.character key and reads it back", async () => {
    for (const id of ["lena", "sana", "idris", "mael"] as const) {
      expect((await updateSettings(ctx(), { avatarCharacter: id })).data.avatarCharacter).toBe(id);
      expect(await getAvatarCharacter(t.db)).toBe(id);
      expect((await getSettings(ctx())).avatarCharacter).toBe(id);
      const row = await t.db.setting.findUniqueOrThrow({ where: { key: "avatar.character" } });
      expect(row.value).toBe(id);
    }
    // The input field name is not written as a key of its own.
    expect(await t.db.setting.findUnique({ where: { key: "avatarCharacter" } })).toBeNull();
  });

  it("refuses an unknown id and writes nothing", async () => {
    await updateSettings(ctx(), { avatarCharacter: "sana" });
    for (const bad of ["zed", "", "LENA", 3, null]) {
      await expectCode(updateSettings(ctx(), { avatarCharacter: bad as never }), "VALIDATION");
    }
    await expectCode(
      updateSettings(ctx(), { theme: "light", avatarCharacter: "zed" as never }),
      "VALIDATION",
    );
    expect(await getAvatarCharacter(t.db)).toBe("sana");
    expect((await getSettings(ctx())).theme).toBe("dark");
  });

  it("reads an unknown stored value as null, without throwing", async () => {
    for (const value of ["hacked", 42, true, ["lena"], { id: "lena" }]) {
      await t.db.setting.upsert({
        where: { key: "avatar.character" },
        create: { key: "avatar.character", value },
        update: { value },
      });
      expect(await getAvatarCharacter(t.db)).toBeNull();
      expect((await getSettings(ctx())).avatarCharacter).toBeNull();
    }
  });

  it("leaves the avatar row and the ledger alone", async () => {
    const task = (await createTask(ctx(), { title: "Earn something" })).data;
    await completeTask(ctx(), task.id);
    const snapshot = async () => ({
      avatar: await t.db.avatar.findFirstOrThrow(),
      ledger: await t.db.transaction.findMany({ orderBy: { createdAt: "asc" } }),
    });
    const before = await snapshot();
    expect(before.avatar.totalExp).toBeGreaterThan(0);
    expect(before.ledger.length).toBeGreaterThan(0);
    await updateSettings(ctx(), { avatarCharacter: "idris" });
    await updateSettings(ctx(), { avatarCharacter: "mael" });
    expect(await snapshot()).toEqual(before);
  });
});

describe("avatar.style", () => {
  it("is illustrated on a database without the key (a 1.1.0 base), and no row is created", async () => {
    expect(await getAvatarStyle(t.db)).toBe("illustrated");
    expect((await getSettings(ctx())).avatarStyle).toBe("illustrated");
    expect(await t.db.setting.findUnique({ where: { key: "avatar.style" } })).toBeNull();
  });

  it("stores chibi under the avatar.style key and reads it back", async () => {
    expect((await updateSettings(ctx(), { avatarStyle: "chibi" })).data.avatarStyle).toBe("chibi");
    expect((await t.db.setting.findUnique({ where: { key: "avatar.style" } }))?.value).toBe("chibi");
    expect(await getAvatarStyle(t.db)).toBe("chibi");
    await updateSettings(ctx(), { avatarStyle: "illustrated" });
    expect((await getSettings(ctx())).avatarStyle).toBe("illustrated");
  });

  it("refuses an unknown value and writes nothing", async () => {
    await expectCode(updateSettings(ctx(), { avatarStyle: "pixel" as never }), "VALIDATION");
    expect(await t.db.setting.findUnique({ where: { key: "avatar.style" } })).toBeNull();
  });

  it("reads an unknown stored value as illustrated, without throwing", async () => {
    for (const value of ["pixel", 42, true, ["chibi"], null]) {
      await t.db.setting.upsert({
        where: { key: "avatar.style" },
        create: { key: "avatar.style", value: value as never },
        update: { value: value as never },
      });
      expect(await getAvatarStyle(t.db)).toBe("illustrated");
      expect((await getSettings(ctx())).avatarStyle).toBe("illustrated");
    }
  });

  it("does not touch the chosen character", async () => {
    await updateSettings(ctx(), { avatarCharacter: "sana" });
    await updateSettings(ctx(), { avatarStyle: "chibi" });
    expect(await getAvatarCharacter(t.db)).toBe("sana");
  });
});

describe("updateRanks", () => {
  it("renames the ranks and moves their thresholds", async () => {
    const edited = ranks().map((r) => ({
      ...r,
      name: `${r.name}!`,
      minLevel: r.tier === 1 ? 1 : r.minLevel + 1,
    }));
    const { data } = await updateRanks(ctx(), edited);
    expect(data.ranks[1]).toEqual({ tier: 2, name: "Apprenti!", minLevel: 6 });
    expect(data.engine.ranks[9]).toEqual({ tier: 10, name: "Légende!", minLevel: 81 });
    const dashboard = await getDashboard(ctx());
    expect(dashboard.player.rank).toEqual({ tier: 1, name: "Novice!", minLevel: 1 });
    expect(dashboard.player.nextRank).toEqual({ tier: 2, name: "Apprenti!", minLevel: 6 });
  });

  it("accepts the tiers in any order and trims names", async () => {
    const shuffled = ranks()
      .reverse()
      .map((r) => ({ ...r, name: `  ${r.name}  ` }));
    const { data } = await updateRanks(ctx(), shuffled);
    expect(data.ranks.map((r) => r.name)).toEqual(DEFAULT_RANKS.map((r) => r.name));
  });

  it("refuses thresholds that do not strictly increase, row by row, and changes nothing", async () => {
    const before = await storedRanks();
    const bad = ranks();
    bad[2] = { ...bad[2]!, minLevel: 5 }; // tier 3 = tier 2
    bad[5] = { ...bad[5]!, minLevel: 12 }; // tier 6 below tier 5 (20)
    bad[0] = { ...bad[0]!, name: "Renommé" };
    const error = await errorOf(updateRanks(ctx(), bad));
    expect(error.code).toBe("VALIDATION");
    expect(error.fieldErrors).toEqual({
      "ranks.3.minLevel": ["Doit être supérieur à 5."],
      "ranks.6.minLevel": ["Doit être supérieur à 20."],
    });
    expect(await storedRanks()).toEqual(before);
  });

  it("refuses a first tier that does not start at level 1", async () => {
    const bad = ranks();
    bad[0] = { ...bad[0]!, minLevel: 2 };
    const error = await errorOf(updateRanks(ctx(), bad));
    expect(error.fieldErrors).toEqual({ "ranks.1.minLevel": ["Le rang 1 commence au niveau 1."] });
    expect(await storedRanks()).toEqual(DEFAULT_RANKS.map((r) => [r.tier, r.name, r.minLevel]));
  });

  it("refuses a list that is not exactly the 10 tiers", async () => {
    await expectCode(updateRanks(ctx(), ranks().slice(0, 9)), "VALIDATION");
    await expectCode(
      updateRanks(ctx(), [...ranks(), { tier: 11, name: "Dieu", minLevel: 200 }]),
      "VALIDATION",
    );
    await expectCode(
      updateRanks(
        ctx(),
        ranks().map((r) => (r.tier === 4 ? { ...r, tier: 3 } : r)),
      ),
      "VALIDATION",
    );
    await expectCode(updateRanks(ctx(), []), "VALIDATION");
  });

  it("validates each field (name, level, unknown keys)", async () => {
    await expectCode(
      updateRanks(
        ctx(),
        ranks().map((r) => ({ ...r, name: "" })),
      ),
      "VALIDATION",
    );
    await expectCode(
      updateRanks(
        ctx(),
        ranks().map((r) => ({ ...r, minLevel: r.minLevel + 0.5 })),
      ),
      "VALIDATION",
    );
    await expectCode(
      updateRanks(
        ctx(),
        ranks().map((r) => ({ ...r, id: "x" })),
      ),
      "VALIDATION",
    );
    await expectCode(updateRanks(ctx(), "ranks" as never), "VALIDATION");
  });

  it("resets to the defaults", async () => {
    await updateRanks(
      ctx(),
      ranks().map((r) => ({ ...r, name: "X" })),
    );
    const { data } = await resetRanks(ctx());
    expect(data.ranks).toEqual(DEFAULT_RANKS.map((r) => ({ ...r })));
  });

  it("a broken rank table in the database falls back to the default ranks", async () => {
    await t.db.rank.update({ where: { tier: 3 }, data: { minLevel: 1 } });
    expect((await loadEngineConfig(t.db)).ranks).toEqual(DEFAULT_CONFIG.ranks);
  });
});

describe("engine overrides", () => {
  it("are merged over DEFAULT_CONFIG without changing it", async () => {
    const merged = mergeEngineConfig(DEFAULT_CONFIG, {
      goldPerExpPct: 20,
      taskDifficultyPct: { FOCUS: 300 },
      playerCurve: { base: 30 },
    });
    expect(merged.goldPerExpPct).toBe(20);
    expect(merged.taskDifficultyPct).toEqual({ EASY: 50, MEDIUM: 100, HARD: 150, FOCUS: 300 });
    expect(merged.playerCurve).toEqual({ base: 30, exponent: 1.5 });
    expect(merged.areaCurve).toEqual(DEFAULT_CONFIG.areaCurve);
    expect(DEFAULT_CONFIG.goldPerExpPct).toBe(10);
    expect(DEFAULT_CONFIG.taskDifficultyPct.FOCUS).toBe(200);
  });

  it("change the rewards from now on, and not the rows already written", async () => {
    const first = (await createTask(ctx(), { title: "avant" })).data;
    await completeTask(ctx(), first.id);
    const { data } = await updateSettings(ctx(), {
      engineOverrides: { goldPerExpPct: 50, statPoints: { task: { MEDIUM: 4 } } },
    });
    expect(data.engineOverrides).toEqual({
      goldPerExpPct: 50,
      statPoints: { task: { MEDIUM: 4 } },
    });
    expect(data.engine.statPoints.task).toEqual({ EASY: 1, MEDIUM: 4, HARD: 2, FOCUS: 3 });

    const second = (await createTask(ctx(), { title: "après" })).data;
    expect(second.reward).toEqual({ exp: 100, gold: 50, statPoints: 4 });
    expect((await completeTask(ctx(), second.id)).data.reward).toEqual({
      exp: 100,
      gold: 50,
      statPoints: 4,
    });
    const rows = await t.db.transaction.findMany({ orderBy: { createdAt: "asc" } });
    expect(rows.map((r) => r.gold)).toEqual([10, 50]);
  });

  it("change the level curve (levels are read from the stored EXP)", async () => {
    const task = (await createTask(ctx(), { title: "t", taskExp: 1000 })).data;
    await completeTask(ctx(), task.id);
    const before = (await getDashboard(ctx())).player.level; // 1000 EXP: level 10 on the default curve
    await updateSettings(ctx(), { engineOverrides: { playerCurve: { base: 100 } } });
    expect((await getDashboard(ctx())).player.level).toBeLessThan(before);
  });

  it("change the defaults of new entities", async () => {
    await updateSettings(ctx(), { engineOverrides: { defaults: { taskExp: 250 } } });
    expect((await createTask(ctx(), { title: "t" })).data.taskExp).toBe(250);
  });

  it("replace the previous set, and null or {} puts the defaults back", async () => {
    await updateSettings(ctx(), { engineOverrides: { goldPerExpPct: 50 } });
    const replaced = await updateSettings(ctx(), {
      engineOverrides: { habitStreak: { stepPct: 10 } },
    });
    expect(replaced.data.engineOverrides).toEqual({ habitStreak: { stepPct: 10 } });
    expect(replaced.data.engine.goldPerExpPct).toBe(10);
    expect(replaced.data.engine.habitStreak).toEqual({ stepPct: 10, maxSteps: 10 });
    expect((await updateSettings(ctx(), { engineOverrides: null })).data.engine).toEqual(
      DEFAULT_CONFIG,
    );
    await updateSettings(ctx(), { engineOverrides: { goldPerExpPct: 50 } });
    expect((await updateSettings(ctx(), { engineOverrides: {} })).data.engineOverrides).toEqual({});
  });

  it("are validated: unknown keys, ranges and types are refused and nothing is stored", async () => {
    const bad: unknown[] = [
      { unknown: 1 },
      { ranks: [] },
      { playerCurve: { exponent: 0.5 } },
      { playerCurve: { base: 0 } },
      { playerCurve: { base: 1, step: 1 } },
      { goldPerExpPct: -1 },
      { goldPerExpPct: 10.5 },
      { actionDifficultyPct: { NIGHTMARE: 300 } },
      { statUpgrade: { maxLevel: 101 } },
      { statUpgrade: { levelsPerStep: 0 } },
      { habitStreak: { maxSteps: 1000 } },
      { defaults: { taskExp: 100_001 } },
      { defaults: { maxBaseValue: 1 } },
      "nope",
    ];
    for (const engineOverrides of bad) {
      await expectCode(
        updateSettings(ctx(), { engineOverrides: engineOverrides as never }),
        "VALIDATION",
      );
    }
    expect(await t.db.setting.findUnique({ where: { key: "engineOverrides" } })).toBeNull();
  });

  it("an invalid stored value is ignored instead of breaking every action", async () => {
    await t.db.setting.create({
      data: { key: "engineOverrides", value: { goldPerExpPct: "lots" } },
    });
    expect(await loadEngineConfig(t.db)).toEqual(DEFAULT_CONFIG);
    const task = (await createTask(ctx(), { title: "t" })).data;
    expect((await completeTask(ctx(), task.id)).data.reward?.gold).toBe(10);
  });
});
