import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AVATAR_ID } from "../seed";
import { createTestDatabase, type TestDatabase } from "../test-db";
import {
  createArea,
  deleteArea,
  listAreas,
  reorderAreas,
  setAreaArchived,
  setAreaManualExp,
  updateArea,
} from "./areas";
import { createHabit, executeHabit } from "./habits";
import { recomputeTotals } from "./ledger";
import { ctxAt, expectCode, resetGame } from "./testing";

let t: TestDatabase;
beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(() => resetGame(t.db));

const ctx = () => ctxAt(t.db, "2026-12-09T10:00:00Z");
const avatar = () => t.db.avatar.findUniqueOrThrow({ where: { id: AVATAR_ID } });

describe("Life Area CRUD", () => {
  it("creates areas with defaults and appends them to the order", async () => {
    const a = (await createArea(ctx(), { name: " Corps " })).data;
    const b = (
      await createArea(ctx(), {
        name: "Esprit",
        purpose: "Apprendre",
        icon: "🧠",
        barColor: "#00ff00",
      })
    ).data;
    expect(a).toMatchObject({
      name: "Corps",
      purpose: "",
      barColor: "#6366f1",
      sortOrder: 0,
      archived: false,
      level: 1,
      totalExp: 0,
      expForNext: 10,
    });
    expect(b).toMatchObject({
      sortOrder: 1,
      purpose: "Apprendre",
      icon: "🧠",
      barColor: "#00ff00",
    });
  });

  it("validates input", async () => {
    await expectCode(createArea(ctx(), { name: "" }), "VALIDATION");
    await expectCode(createArea(ctx(), { name: "x", barColor: "red" }), "VALIDATION");
    await expectCode(createArea(ctx(), { name: "x".repeat(61) }), "VALIDATION");
    await expectCode(createArea(ctx(), { name: "x", manualExp: 5 } as never), "VALIDATION");
  });

  it("updates a subset and rejects unknown ids and empty updates", async () => {
    const area = (await createArea(ctx(), { name: "Corps", purpose: "Santé" })).data;
    const updated = await updateArea(ctx(), area.id, { name: "Santé" });
    expect(updated.data).toMatchObject({ name: "Santé", purpose: "Santé" });
    await expectCode(updateArea(ctx(), area.id, {}), "VALIDATION");
    await expectCode(updateArea(ctx(), "nope", { name: "x" }), "NOT_FOUND");
  });

  it("archives and restores, hiding archived areas from the default list", async () => {
    const a = (await createArea(ctx(), { name: "A" })).data;
    await createArea(ctx(), { name: "B" });
    await setAreaArchived(ctx(), { id: a.id, archived: true });
    expect((await listAreas(ctx())).map((x) => x.name)).toEqual(["B"]);
    expect((await listAreas(ctx(), { includeArchived: true })).map((x) => x.name)).toEqual([
      "A",
      "B",
    ]);
    await setAreaArchived(ctx(), { id: a.id, archived: false });
    expect(await listAreas(ctx())).toHaveLength(2);
  });

  it("deletes an empty area and refuses one with history", async () => {
    const empty = (await createArea(ctx(), { name: "Vide" })).data;
    const used = (await createArea(ctx(), { name: "Utilisée" })).data;
    const habit = (await createHabit(ctx(), { name: "H", lifeAreaId: used.id })).data;
    await executeHabit(ctx(), habit.id);
    await expectCode(deleteArea(ctx(), used.id), "HAS_HISTORY");
    await deleteArea(ctx(), empty.id);
    expect((await listAreas(ctx())).map((a) => a.name)).toEqual(["Utilisée"]);
    await expectCode(deleteArea(ctx(), empty.id), "NOT_FOUND");
  });
});

describe("reorderAreas", () => {
  it("applies the given order and keeps unlisted areas after it", async () => {
    const [a, b, c] = [
      (await createArea(ctx(), { name: "A" })).data,
      (await createArea(ctx(), { name: "B" })).data,
      (await createArea(ctx(), { name: "C" })).data,
    ];
    const { data } = await reorderAreas(ctx(), [c.id, a.id]);
    expect(data.map((x) => x.name)).toEqual(["C", "A", "B"]);
    expect(data.map((x) => x.sortOrder)).toEqual([0, 1, 2]);
    expect((await listAreas(ctx())).map((x) => x.id)).toEqual([c.id, a.id, b.id]);
  });

  it("rejects duplicates and unknown ids without changing anything", async () => {
    const a = (await createArea(ctx(), { name: "A" })).data;
    const b = (await createArea(ctx(), { name: "B" })).data;
    await expectCode(reorderAreas(ctx(), [a.id, a.id]), "VALIDATION");
    await expectCode(reorderAreas(ctx(), [b.id, "nope"]), "NOT_FOUND");
    expect((await listAreas(ctx())).map((x) => x.id)).toEqual([a.id, b.id]);
  });
});

describe("setAreaManualExp", () => {
  it("records the difference as an ADJUSTMENT row on the area and the player", async () => {
    const area = (await createArea(ctx(), { name: "Corps" })).data;
    const { data, events } = await setAreaManualExp(ctx(), { id: area.id, manualExp: 100 });

    expect(data).toMatchObject({ delta: 100, reward: { exp: 100, gold: 0, statPoints: 0 } });
    expect(data.area).toMatchObject({ manualExp: 100, totalExp: 100 });
    const row = await t.db.transaction.findFirstOrThrow();
    expect(row).toMatchObject({
      source: "ADJUSTMENT",
      sourceId: area.id,
      lifeAreaId: area.id,
      exp: 100,
      gold: 0,
      statPoints: 0,
    });
    expect(await avatar()).toMatchObject({ totalExp: 100, gold: 0 });
    expect(
      await t.db.notification.findFirstOrThrow({ where: { kind: "ADJUSTMENT" } }),
    ).toMatchObject({
      exp: 100,
      transactionId: row.id,
    });
    // 100 EXP: area level 1 -> 4 (cum. 10, 38, 85 -> level 4), player 1 -> 3.
    expect(events).toContainEqual({
      type: "LEVEL_UP",
      scope: "area",
      areaId: area.id,
      from: 1,
      to: 4,
    });
    expect(events).toContainEqual({ type: "LEVEL_UP", scope: "player", from: 1, to: 3 });
  });

  it("applies a negative difference silently and keeps the area on the ledger", async () => {
    const area = (await createArea(ctx(), { name: "Corps" })).data;
    await setAreaManualExp(ctx(), { id: area.id, manualExp: 100 });
    const { data, events } = await setAreaManualExp(ctx(), { id: area.id, manualExp: 40 });
    expect(data.delta).toBe(-60);
    expect(events).toEqual([]);
    expect(await avatar()).toMatchObject({ totalExp: 40 });
    expect(await t.db.lifeArea.findUniqueOrThrow({ where: { id: area.id } })).toMatchObject({
      manualExp: 40,
      totalExp: 40,
    });
    expect(await recomputeTotals(ctx())).toEqual({
      avatarChanged: false,
      areasChanged: 0,
      habitsChanged: 0,
    });
  });

  it("adds to the EXP earned by habits and writes nothing for an unchanged value", async () => {
    const area = (await createArea(ctx(), { name: "Corps" })).data;
    const habit = (await createHabit(ctx(), { name: "H", lifeAreaId: area.id })).data;
    await executeHabit(ctx(), habit.id);
    await setAreaManualExp(ctx(), { id: area.id, manualExp: 25 });
    expect((await listAreas(ctx()))[0]).toMatchObject({ totalExp: 75, manualExp: 25 });
    const same = await setAreaManualExp(ctx(), { id: area.id, manualExp: 25 });
    expect(same.data).toMatchObject({ delta: 0, transactionId: null });
    expect(await t.db.transaction.count()).toBe(2);
  });

  it("validates the value and the area", async () => {
    const area = (await createArea(ctx(), { name: "Corps" })).data;
    await expectCode(setAreaManualExp(ctx(), { id: area.id, manualExp: -1 }), "VALIDATION");
    await expectCode(setAreaManualExp(ctx(), { id: area.id, manualExp: 1.5 }), "VALIDATION");
    await expectCode(setAreaManualExp(ctx(), { id: "nope", manualExp: 5 }), "NOT_FOUND");
  });
});
