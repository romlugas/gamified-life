import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  AVATAR_ID,
  DEFAULT_CUSTOM_REWARDS,
  DEFAULT_MARKET_ITEMS,
  DEFAULT_RANKS,
  DEFAULT_STAT_ATTRIBUTES,
  seedDatabase,
} from "./seed";
import { createTestDatabase, type TestDatabase } from "./test-db";

let t: TestDatabase;

beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});

async function counts() {
  const { db } = t;
  return {
    avatar: await db.avatar.count(),
    ranks: await db.rank.count(),
    stats: await db.statAttribute.count(),
    settings: await db.setting.count(),
    marketItems: await db.marketItem.count(),
    rewards: await db.customReward.count(),
  };
}

describe("seedDatabase", () => {
  it("writes the French defaults on an empty database", async () => {
    const result = await seedDatabase(t.db);
    expect(result.initialContentWritten).toBe(true);

    const ranks = await t.db.rank.findMany({ orderBy: { tier: "asc" } });
    expect(ranks).toHaveLength(10);
    expect(ranks.map((r) => r.name)).toEqual(DEFAULT_RANKS.map((r) => r.name));
    expect(ranks[0]).toMatchObject({ name: "Novice", minLevel: 1 });
    expect(ranks[9]).toMatchObject({ name: "Légende", minLevel: 80 });

    const stats = await t.db.statAttribute.findMany({ orderBy: { sortOrder: "asc" } });
    expect(stats.map((s) => s.name)).toEqual([
      "Force",
      "Intelligence",
      "Sagesse",
      "Charisme",
      "Vitalité",
      "Discipline",
    ]);
    expect(stats.every((s) => s.level === 0)).toBe(true);

    expect(await t.db.setting.findUnique({ where: { key: "theme" } })).toMatchObject({
      value: "dark",
    });
    expect(await t.db.setting.findUnique({ where: { key: "sceneMode" } })).toMatchObject({
      value: "auto",
    });
    expect(await t.db.setting.findUnique({ where: { key: "reducedMotion" } })).toMatchObject({
      value: "auto",
    });
    expect(await t.db.avatar.findUnique({ where: { id: AVATAR_ID } })).toMatchObject({
      loginExp: 20,
      baseGold: 10,
      totalExp: 0,
    });
    expect(await t.db.marketItem.count()).toBe(DEFAULT_MARKET_ITEMS.length);
    expect(await t.db.customReward.count()).toBe(DEFAULT_CUSTOM_REWARDS.length);
    expect(DEFAULT_STAT_ATTRIBUTES).toHaveLength(6);
  });

  it("is idempotent: a second run changes nothing", async () => {
    const before = await counts();
    const rows = await t.db.rank.findMany({ orderBy: { tier: "asc" } });

    const result = await seedDatabase(t.db);

    expect(result.initialContentWritten).toBe(false);
    expect(await counts()).toEqual(before);
    expect(await t.db.rank.findMany({ orderBy: { tier: "asc" } })).toEqual(rows);
  });

  it("never overwrites or resurrects what the player changed", async () => {
    const { db } = t;
    await db.rank.update({ where: { tier: 2 }, data: { name: "Disciple", minLevel: 6 } });
    await db.avatar.update({ where: { id: AVATAR_ID }, data: { name: "Aria", totalExp: 123 } });
    await db.setting.update({ where: { key: "theme" }, data: { value: "fantasy" } });
    await db.marketItem.deleteMany({ where: { name: DEFAULT_MARKET_ITEMS[0].name } });
    const before = await counts();

    await seedDatabase(db);

    expect(await db.rank.findUnique({ where: { tier: 2 } })).toMatchObject({
      name: "Disciple",
      minLevel: 6,
    });
    expect(await db.avatar.findUnique({ where: { id: AVATAR_ID } })).toMatchObject({
      name: "Aria",
      totalExp: 123,
    });
    expect(await db.setting.findUnique({ where: { key: "theme" } })).toMatchObject({
      value: "fantasy",
    });
    expect(await counts()).toEqual(before);
  });
});
