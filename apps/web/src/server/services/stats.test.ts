import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AVATAR_ID } from "../seed";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { recomputeTotals } from "./ledger";
import { listNotifications } from "./notifications";
import {
  createStatAttribute,
  deleteStatAttribute,
  getStats,
  updateStatAttribute,
  upgradeStat,
} from "./stats";
import { updateSettings } from "./settings";
import { ctxAt, expectCode, grantStatPoints, resetGame } from "./testing";

let t: TestDatabase;
beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(() => resetGame(t.db));

const ctx = () => ctxAt(t.db, "2026-12-10T10:00:00Z");
const avatar = () => t.db.avatar.findUniqueOrThrow({ where: { id: AVATAR_ID } });

async function force() {
  const stats = await getStats(ctx());
  const attribute = stats.attributes.find((a) => a.name === "Force");
  if (!attribute) throw new Error("seed has no Force");
  return attribute;
}

describe("getStats", () => {
  it("returns the wallet, the seeded attributes at level 0 and the confirmation flag", async () => {
    const stats = await getStats(ctx());
    expect(stats.wallet).toBe(0);
    expect(stats.confirmUpgrade).toBe(true);
    expect(stats.maxLevel).toBe(100);
    expect(stats.attributes.map((a) => a.name)).toEqual([
      "Force",
      "Intelligence",
      "Sagesse",
      "Charisme",
      "Vitalité",
      "Discipline",
    ]);
    expect(stats.attributes[0]).toMatchObject({ level: 0, nextCost: 1, canUpgrade: false });
    await grantStatPoints(t.db, 1);
    expect((await getStats(ctx())).attributes[0]?.canUpgrade).toBe(true);
    await updateSettings(ctx(), { confirmStatUpgrade: false });
    expect((await getStats(ctx())).confirmUpgrade).toBe(false);
  });
});

describe("upgradeStat", () => {
  it("costs 1 point per level from 0 to 4, then 2: cost and wallet follow the engine", async () => {
    const attribute = await force();
    await grantStatPoints(t.db, 20);
    const costs: number[] = [];
    for (let level = 0; level < 7; level += 1) {
      const { data } = await upgradeStat(ctx(), attribute.id);
      costs.push(data.cost);
      expect(data).toMatchObject({ from: level, to: level + 1 });
    }
    // Levels 0-4: 1 point each; levels 5 and 6: 2 points each (spec §7).
    expect(costs).toEqual([1, 1, 1, 1, 1, 2, 2]);
    expect((await avatar()).statPoints).toBe(20 - 9);
    expect(await t.db.statTransaction.count()).toBe(7);
    expect((await force()).level).toBe(7);
  });

  it("writes one StatTransaction, one notification and the event; wallet in the result", async () => {
    const attribute = await force();
    await grantStatPoints(t.db, 3);
    const { data, events } = await upgradeStat(ctx(), attribute.id);
    expect(data).toMatchObject({ from: 0, to: 1, cost: 1, wallet: 2 });
    expect(data.attribute).toMatchObject({ level: 1, nextCost: 1, canUpgrade: true });
    expect(events).toEqual([
      { type: "STAT_UPGRADED", attributeId: attribute.id, from: 0, to: 1, cost: 1 },
    ]);
    const row = await t.db.statTransaction.findUniqueOrThrow({
      where: { id: data.statTransactionId },
    });
    expect(row).toMatchObject({ attributeId: attribute.id, fromLevel: 0, toLevel: 1, cost: 1 });
    const page = await listNotifications(ctx(), {});
    expect(page.items[0]).toMatchObject({ kind: "STAT_UPGRADE", title: "Statistique améliorée" });
    expect(page.items[0]?.body).toContain("Force");
    // The ledger is untouched: only the wallet changed, and recomputing agrees.
    expect(await t.db.transaction.count()).toBe(1);
    expect(await recomputeTotals(ctx())).toMatchObject({ avatarChanged: false });
    expect((await avatar()).statPoints).toBe(2);
  });

  it("refuses with too few points and leaves nothing behind", async () => {
    const attribute = await force();
    await expectCode(upgradeStat(ctx(), attribute.id), "INSUFFICIENT_STAT_POINTS");
    expect(await t.db.statTransaction.count()).toBe(0);
    expect((await force()).level).toBe(0);
    expect(await t.db.notification.count({ where: { kind: "STAT_UPGRADE" } })).toBe(0);

    // At level 5 an upgrade costs 2: one point is not enough.
    await t.db.statAttribute.update({ where: { id: attribute.id }, data: { level: 5 } });
    await grantStatPoints(t.db, 1);
    await expectCode(upgradeStat(ctx(), attribute.id), "INSUFFICIENT_STAT_POINTS");
    expect((await avatar()).statPoints).toBe(1);
  });

  it("goes from 0 to 100 for 1,050 points in total, then refuses with MAX_LEVEL", async () => {
    const attribute = await force();
    await grantStatPoints(t.db, 1050);
    let spent = 0;
    for (let i = 0; i < 100; i += 1) spent += (await upgradeStat(ctx(), attribute.id)).data.cost;
    expect(spent).toBe(1050);
    expect((await avatar()).statPoints).toBe(0);
    await grantStatPoints(t.db, 500);
    await expectCode(upgradeStat(ctx(), attribute.id), "MAX_LEVEL");
    const maxed = await force();
    expect(maxed).toMatchObject({ level: 100, nextCost: null, canUpgrade: false });
    expect((await avatar()).statPoints).toBe(500);
    expect(await t.db.statTransaction.count()).toBe(100);
  }, 120_000);

  it("refuses when a reversal left the wallet negative", async () => {
    const attribute = await force();
    await grantStatPoints(t.db, -2);
    await expectCode(upgradeStat(ctx(), attribute.id), "INSUFFICIENT_STAT_POINTS");
    expect((await avatar()).statPoints).toBe(-2);
  });

  it("recomputing the totals subtracts what the upgrades cost", async () => {
    const attribute = await force();
    await grantStatPoints(t.db, 10);
    await upgradeStat(ctx(), attribute.id);
    await upgradeStat(ctx(), attribute.id);
    await t.db.avatar.update({ where: { id: AVATAR_ID }, data: { statPoints: 999 } });
    await recomputeTotals(ctx());
    expect((await avatar()).statPoints).toBe(8);
  });

  it("honours the engine overrides (cost step, maximum level)", async () => {
    const attribute = await force();
    await updateSettings(ctx(), {
      engineOverrides: { statUpgrade: { levelsPerStep: 1, maxLevel: 3 } },
    });
    await grantStatPoints(t.db, 100);
    const costs = [
      (await upgradeStat(ctx(), attribute.id)).data.cost,
      (await upgradeStat(ctx(), attribute.id)).data.cost,
      (await upgradeStat(ctx(), attribute.id)).data.cost,
    ];
    expect(costs).toEqual([1, 2, 3]);
    await expectCode(upgradeStat(ctx(), attribute.id), "MAX_LEVEL");
  });

  it("refuses unknown ids", async () => {
    await expectCode(upgradeStat(ctx(), "nope"), "NOT_FOUND");
    await expectCode(upgradeStat(ctx(), ""), "VALIDATION");
  });
});

describe("attributes CRUD", () => {
  it("creates at the end, updates and deletes an unused attribute", async () => {
    const { data } = await createStatAttribute(ctx(), { name: "Créativité", color: "#14b8a6" });
    expect(data).toMatchObject({ name: "Créativité", level: 0, sortOrder: 6, color: "#14b8a6" });
    const updated = await updateStatAttribute(ctx(), data.id, {
      description: "Imaginer.",
      name: "Création",
    });
    expect(updated.data).toMatchObject({ name: "Création", description: "Imaginer." });
    await deleteStatAttribute(ctx(), data.id);
    expect((await getStats(ctx())).attributes).toHaveLength(6);
  });

  it("refuses to delete an attribute that was upgraded (HAS_HISTORY)", async () => {
    const attribute = await force();
    await grantStatPoints(t.db, 1);
    await upgradeStat(ctx(), attribute.id);
    await expectCode(deleteStatAttribute(ctx(), attribute.id), "HAS_HISTORY");
    expect((await getStats(ctx())).attributes).toHaveLength(6);
  });

  it("validates its input and cannot set the level directly", async () => {
    const attribute = await force();
    await expectCode(createStatAttribute(ctx(), { name: "" }), "VALIDATION");
    await expectCode(createStatAttribute(ctx(), { name: "x", color: "red" }), "VALIDATION");
    await expectCode(
      updateStatAttribute(ctx(), attribute.id, { level: 50 } as never),
      "VALIDATION",
    );
    await expectCode(updateStatAttribute(ctx(), attribute.id, {}), "VALIDATION");
    await expectCode(updateStatAttribute(ctx(), "nope", { name: "x" }), "NOT_FOUND");
    await expectCode(deleteStatAttribute(ctx(), "nope"), "NOT_FOUND");
    expect((await force()).level).toBe(0);
  });
});
