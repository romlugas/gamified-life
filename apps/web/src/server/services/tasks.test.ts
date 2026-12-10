import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AVATAR_ID } from "../seed";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { createArea } from "./areas";
import { recomputeTotals } from "./ledger";
import { createQuest } from "./quests";
import { createCustomReward } from "./rewards";
import {
  completeTask,
  createSubTask,
  createTask,
  deleteSubTask,
  deleteTask,
  getTask,
  listTasks,
  reopenTask,
  reorderSubTasks,
  setTaskStage,
  toggleSubTask,
  updateSubTask,
  updateTask,
} from "./tasks";
import { ctxAt, errorOf, expectCode, resetGame } from "./testing";

let t: TestDatabase;
beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(() => resetGame(t.db));

const NOW = "2026-12-10T10:00:00Z";
const ctx = () => ctxAt(t.db, NOW);
const avatar = () => t.db.avatar.findUniqueOrThrow({ where: { id: AVATAR_ID } });

async function setup(input: Partial<Parameters<typeof createTask>[1]> = {}) {
  const area = (await createArea(ctx(), { name: "Esprit" })).data;
  const task = (
    await createTask(ctx(), { title: "Ranger le bureau", lifeAreaId: area.id, ...input })
  ).data;
  return { area, task };
}

describe("createTask / updateTask / listTasks", () => {
  it("applies the defaults and returns the reward preview", async () => {
    const { data } = await createTask(ctx(), { title: "  Appeler le garage  " });
    expect(data).toMatchObject({
      title: "Appeler le garage",
      difficulty: "MEDIUM",
      taskExp: 100,
      stage: "CAPTURE",
      due: null,
      completedAt: null,
      lifeAreaId: null,
      subTasks: [],
      reward: { exp: 100, gold: 10, statPoints: 1 },
    });
  });

  it("accepts a date-only or a full ISO due date, and refuses anything else", async () => {
    const day = (await createTask(ctx(), { title: "a", due: "2026-12-15" })).data;
    expect(day.due).toBe("2026-12-15T00:00:00.000Z");
    const instant = (await createTask(ctx(), { title: "b", due: "2026-12-15T18:30:00+01:00" }))
      .data;
    expect(instant.due).toBe("2026-12-15T17:30:00.000Z");
    await expectCode(createTask(ctx(), { title: "c", due: "demain" }), "VALIDATION");
    const cleared = await updateTask(ctx(), day.id, { due: null });
    expect(cleared.data.due).toBeNull();
  });

  it("links to an area, a quest and a custom reward, and refuses unknown links", async () => {
    const area = (await createArea(ctx(), { name: "Corps" })).data;
    const quest = (await createQuest(ctx(), { title: "Marathon" })).data;
    const reward = (await createCustomReward(ctx(), { name: "Glace", price: 10 })).data;
    const { data } = await createTask(ctx(), {
      title: "Courir",
      lifeAreaId: area.id,
      questId: quest.id,
      customRewardId: reward.id,
    });
    expect(data).toMatchObject({
      lifeAreaId: area.id,
      questId: quest.id,
      skillId: null,
      customRewardId: reward.id,
    });
    const error = await errorOf(
      createTask(ctx(), { title: "x", questId: "nope", skillId: "nope" }),
    );
    expect(error.code).toBe("VALIDATION");
    expect(Object.keys(error.fieldErrors ?? {}).sort()).toEqual(["questId", "skillId"]);
    expect(await t.db.task.count()).toBe(1);
  });

  it("validates the payload (unknown keys, bounds, empty update, no COMPLETED at creation)", async () => {
    await expectCode(createTask(ctx(), { title: "" }), "VALIDATION");
    await expectCode(createTask(ctx(), { title: "x", taskExp: 100_001 }), "VALIDATION");
    await expectCode(createTask(ctx(), { title: "x", extra: 1 } as never), "VALIDATION");
    await expectCode(createTask(ctx(), { title: "x", stage: "COMPLETED" } as never), "VALIDATION");
    const { task } = await setup();
    await expectCode(updateTask(ctx(), task.id, {}), "VALIDATION");
    await expectCode(updateTask(ctx(), task.id, { stage: "COMPLETED" } as never), "VALIDATION");
    await expectCode(updateTask(ctx(), "nope", { title: "x" }), "NOT_FOUND");
    expect((await updateTask(ctx(), task.id, { notes: "n", taskExp: 40 })).data).toMatchObject({
      notes: "n",
      taskExp: 40,
      reward: { exp: 40, gold: 4, statPoints: 1 },
    });
  });

  it("lists in creation order and filters by stage and links", async () => {
    const a = (await createTask(ctx(), { title: "a", stage: "PENDING" })).data;
    const b = (await createTask(ctx(), { title: "b" })).data;
    const c = (await createTask(ctx(), { title: "c", stage: "ADVANCING" })).data;
    expect((await listTasks(ctx())).map((x) => x.id)).toEqual([a.id, b.id, c.id]);
    expect((await listTasks(ctx(), { stage: "PENDING" })).map((x) => x.id)).toEqual([a.id]);
    expect((await listTasks(ctx(), { stage: ["CAPTURE", "ADVANCING"] })).map((x) => x.id)).toEqual([
      b.id,
      c.id,
    ]);
    await completeTask(ctx(), c.id);
    expect((await listTasks(ctx(), { stage: "COMPLETED" })).map((x) => x.id)).toEqual([c.id]);
    expect(await listTasks(ctx(), { questId: "none" })).toEqual([]);
  });

  it("creates the checklist with the task", async () => {
    const { data } = await createTask(ctx(), {
      title: "Déménager",
      subTasks: ["Cartons", "Camion"],
    });
    expect(data.subTasks.map((s) => [s.title, s.sortOrder, s.done])).toEqual([
      ["Cartons", 0, false],
      ["Camion", 1, false],
    ]);
    expect(data).toMatchObject({ subTaskCount: 2, subTasksDone: 0 });
  });
});

describe("completeTask", () => {
  it("pays the reward once: ledger row, notification, player and area totals", async () => {
    const { area, task } = await setup({ difficulty: "FOCUS" });
    const { data, events } = await completeTask(ctx(), task.id);

    // Focus, 100 EXP: +200 EXP, +20 Gold, +3 SP (spec §11).
    expect(data.reward).toEqual({ exp: 200, gold: 20, statPoints: 3 });
    expect(data.task).toMatchObject({
      stage: "COMPLETED",
      completedAt: "2026-12-10T10:00:00.000Z",
    });
    expect(events.map((e) => e.type)).toEqual(
      expect.arrayContaining(["EXP_GAINED", "GOLD_GAINED", "STAT_POINTS_GAINED", "LEVEL_UP"]),
    );

    const rows = await t.db.transaction.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      id: data.transactionId,
      source: "TASK",
      sourceId: task.id,
      lifeAreaId: area.id,
      direction: "EARN",
      exp: 200,
      gold: 20,
      statPoints: 3,
      label: "Ranger le bureau",
    });
    expect(await avatar()).toMatchObject({ totalExp: 200, gold: 20, statPoints: 3 });
    expect(await t.db.lifeArea.findUniqueOrThrow({ where: { id: area.id } })).toMatchObject({
      totalExp: 200,
      totalGold: 20,
    });
    const notifications = await t.db.notification.findMany({ where: { kind: "TASK" } });
    expect(notifications).toHaveLength(1);
    expect(notifications[0]?.transactionId).toBe(data.transactionId);
    expect(
      (await t.db.task.findUniqueOrThrow({ where: { id: task.id } })).completionTransactionId,
    ).toBe(data.transactionId);
  });

  it("refuses to complete twice and writes nothing the second time", async () => {
    const { task } = await setup();
    await completeTask(ctx(), task.id);
    await expectCode(completeTask(ctx(), task.id), "ALREADY_COMPLETED");
    await expectCode(setTaskStage(ctx(), { id: task.id, stage: "COMPLETED" }), "ALREADY_COMPLETED");
    expect(await t.db.transaction.count()).toBe(1);
    expect(await avatar()).toMatchObject({ totalExp: 100 });
  });

  it("uses the difficulty table and the task's own base EXP", async () => {
    const easy = (await createTask(ctx(), { title: "e", difficulty: "EASY" })).data;
    expect((await completeTask(ctx(), easy.id)).data.reward).toEqual({
      exp: 50,
      gold: 5,
      statPoints: 1,
    });
    const hard = (await createTask(ctx(), { title: "h", difficulty: "HARD", taskExp: 33 })).data;
    // 33 x 150 % = 49.5 -> 50; Gold: 3 (3.3 rounded) x 150 % = 4.5 -> 5.
    expect((await completeTask(ctx(), hard.id)).data.reward).toEqual({
      exp: 50,
      gold: 5,
      statPoints: 2,
    });
  });

  it("works for a task without a Life Area (player totals only)", async () => {
    const { data } = await createTask(ctx(), { title: "Libre" });
    await completeTask(ctx(), data.id);
    expect(await avatar()).toMatchObject({ totalExp: 100, gold: 10 });
    expect((await t.db.transaction.findFirstOrThrow()).lifeAreaId).toBeNull();
  });
});

describe("reopenTask", () => {
  it("round trip: completing then reopening restores every total", async () => {
    const { area, task } = await setup({ difficulty: "HARD" });
    const before = {
      avatar: await avatar(),
      area: await t.db.lifeArea.findUniqueOrThrow({ where: { id: area.id } }),
    };

    const done = (await completeTask(ctx(), task.id)).data;
    const reopened = (await reopenTask(ctx(), { id: task.id })).data;

    expect(reopened.task).toMatchObject({ stage: "ADVANCING", completedAt: null });
    expect(reopened.transactionId).not.toBe(done.transactionId);
    expect(reopened.snapshot?.player).toMatchObject({ totalExp: 0, gold: 0, statPoints: 0 });
    const after = {
      avatar: await avatar(),
      area: await t.db.lifeArea.findUniqueOrThrow({ where: { id: area.id } }),
    };
    expect(after.avatar).toMatchObject({
      totalExp: before.avatar.totalExp,
      gold: before.avatar.gold,
      statPoints: before.avatar.statPoints,
    });
    expect(after.area).toMatchObject({
      totalExp: before.area.totalExp,
      totalGold: before.area.totalGold,
    });

    const rows = await t.db.transaction.findMany({ orderBy: { createdAt: "asc" } });
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({
      reversalOfId: done.transactionId,
      exp: -150,
      gold: -15,
      statPoints: -2,
      lifeAreaId: area.id,
      source: "TASK",
    });
    expect(await t.db.notification.count({ where: { kind: "REVERSED" } })).toBe(1);
    expect(
      (await t.db.task.findUniqueOrThrow({ where: { id: task.id } })).completionTransactionId,
    ).toBeNull();
    // The caches agree with the ledger.
    expect(await recomputeTotals(ctx())).toEqual({
      avatarChanged: false,
      areasChanged: 0,
      habitsChanged: 0,
    });
  });

  it("can be completed again after a reopen, and pays again", async () => {
    const { task } = await setup();
    await completeTask(ctx(), task.id);
    await reopenTask(ctx(), { id: task.id, stage: "PENDING" });
    expect((await getTask(ctx(), task.id)).stage).toBe("PENDING");
    await completeTask(ctx(), task.id);
    expect(await avatar()).toMatchObject({ totalExp: 100, gold: 10, statPoints: 1 });
    expect(await t.db.transaction.count()).toBe(3);
    expect(await recomputeTotals(ctx())).toMatchObject({ avatarChanged: false });
  });

  it("refuses a task that is not completed and a stage it does not have", async () => {
    const { task } = await setup();
    await expectCode(reopenTask(ctx(), { id: task.id }), "NOT_COMPLETED");
    await completeTask(ctx(), task.id);
    await expectCode(reopenTask(ctx(), { id: task.id, stage: "QUEUED" }), "VALIDATION");
    await expectCode(reopenTask(ctx(), { id: "nope" }), "NOT_FOUND");
    expect(await t.db.transaction.count()).toBe(1);
  });

  it("a stage change away from COMPLETED reopens; other stage changes write nothing", async () => {
    const { task } = await setup();
    const moved = (await setTaskStage(ctx(), { id: task.id, stage: "PENDING" })).data;
    expect(moved).toMatchObject({ transactionId: null, reward: null, snapshot: null });
    expect(moved.task.stage).toBe("PENDING");
    await completeTask(ctx(), task.id);
    const back = (await setTaskStage(ctx(), { id: task.id, stage: "CAPTURE" })).data;
    expect(back.task.stage).toBe("CAPTURE");
    expect(back.transactionId).not.toBeNull();
    expect(await avatar()).toMatchObject({ totalExp: 0 });
  });

  it("reverses the original amounts even if the task was edited after completion", async () => {
    const { area, task } = await setup();
    await completeTask(ctx(), task.id);
    const other = (await createArea(ctx(), { name: "Corps" })).data;
    await updateTask(ctx(), task.id, { taskExp: 1000, difficulty: "FOCUS", lifeAreaId: other.id });
    await reopenTask(ctx(), { id: task.id });
    expect(await avatar()).toMatchObject({ totalExp: 0, gold: 0, statPoints: 0 });
    expect((await t.db.lifeArea.findUniqueOrThrow({ where: { id: area.id } })).totalExp).toBe(0);
    expect((await t.db.lifeArea.findUniqueOrThrow({ where: { id: other.id } })).totalExp).toBe(0);
  });
});

describe("deleteTask", () => {
  it("deletes the task and its checklist; a completed task keeps its ledger rows", async () => {
    const { task } = await setup({ subTasks: ["a", "b"] });
    await completeTask(ctx(), task.id);
    await deleteTask(ctx(), task.id);
    expect(await t.db.task.count()).toBe(0);
    expect(await t.db.subTask.count()).toBe(0);
    expect(await t.db.transaction.count()).toBe(1);
    expect(await avatar()).toMatchObject({ totalExp: 100 });
    await expectCode(deleteTask(ctx(), task.id), "NOT_FOUND");
  });
});

describe("checklist", () => {
  it("adds, renames, toggles, reorders and deletes items", async () => {
    const { task } = await setup();
    const one = (await createSubTask(ctx(), { taskId: task.id, title: "Un" })).data;
    const two = (await createSubTask(ctx(), { taskId: task.id, title: "Deux" })).data;
    const three = (await createSubTask(ctx(), { taskId: task.id, title: "Trois" })).data;
    const [a, b, c] = three.subTasks;
    expect([one.subTasks.length, two.subTasks.length, three.subTasks.length]).toEqual([1, 2, 3]);
    if (!a || !b || !c) throw new Error("expected 3 items");

    const renamed = (await updateSubTask(ctx(), b.id, { title: "Deuxième" })).data;
    expect(renamed.subTasks[1]?.title).toBe("Deuxième");

    const toggled = (await toggleSubTask(ctx(), { id: a.id })).data;
    expect(toggled).toMatchObject({ subTaskCount: 3, subTasksDone: 1 });
    expect((await toggleSubTask(ctx(), { id: a.id })).data.subTasksDone).toBe(0);
    expect((await toggleSubTask(ctx(), { id: a.id, done: true })).data.subTasksDone).toBe(1);
    expect((await toggleSubTask(ctx(), { id: a.id, done: true })).data.subTasksDone).toBe(1);

    const reordered = (await reorderSubTasks(ctx(), { taskId: task.id, ids: [c.id, a.id] })).data;
    expect(reordered.subTasks.map((s) => s.title)).toEqual(["Trois", "Un", "Deuxième"]);
    expect(reordered.subTasks.map((s) => s.sortOrder)).toEqual([0, 1, 2]);

    const removed = (await deleteSubTask(ctx(), a.id)).data;
    expect(removed.subTasks.map((s) => s.title)).toEqual(["Trois", "Deuxième"]);
  });

  it("is only a checklist: it never pays, and completing the task does not need it done", async () => {
    const { task } = await setup({ subTasks: ["a"] });
    const item = (await getTask(ctx(), task.id)).subTasks[0];
    if (!item) throw new Error("missing item");
    await toggleSubTask(ctx(), { id: item.id });
    expect(await t.db.transaction.count()).toBe(0);
    await completeTask(ctx(), task.id);
    expect(await t.db.transaction.count()).toBe(1);
  });

  it("refuses unknown tasks and items, and items of another task in a reorder", async () => {
    const { task } = await setup({ subTasks: ["a"] });
    const other = (await createTask(ctx(), { title: "autre", subTasks: ["z"] })).data;
    const foreign = other.subTasks[0];
    if (!foreign) throw new Error("missing item");
    await expectCode(createSubTask(ctx(), { taskId: "nope", title: "x" }), "NOT_FOUND");
    await expectCode(createSubTask(ctx(), { taskId: task.id, title: "" }), "VALIDATION");
    await expectCode(toggleSubTask(ctx(), { id: "nope" }), "NOT_FOUND");
    await expectCode(updateSubTask(ctx(), "nope", { title: "x" }), "NOT_FOUND");
    await expectCode(deleteSubTask(ctx(), "nope"), "NOT_FOUND");
    await expectCode(reorderSubTasks(ctx(), { taskId: task.id, ids: [foreign.id] }), "NOT_FOUND");
    await expectCode(reorderSubTasks(ctx(), { taskId: task.id, ids: ["a", "a"] }), "VALIDATION");
  });
});

describe("earned (the paid reward)", () => {
  it("keeps what was paid when the task is edited, and is null unless completed", async () => {
    const { task } = await setup();
    expect(task.earned).toBeNull();
    const done = (await completeTask(ctx(), task.id)).data;
    expect(done.task.earned).toEqual({ exp: 100, gold: 10, statPoints: 1 });
    expect(done.task.earned).toEqual(done.reward);

    const edited = (await updateTask(ctx(), task.id, { taskExp: 400, difficulty: "HARD" })).data;
    expect(edited.reward).not.toEqual(done.reward);
    expect(edited.earned).toEqual(done.reward);
    expect((await getTask(ctx(), task.id)).earned).toEqual(done.reward);
    expect((await listTasks(ctx())).find((x) => x.id === task.id)?.earned).toEqual(done.reward);

    // The reversal takes back exactly `earned`, and the reopened task has nothing paid.
    const reopened = (await reopenTask(ctx(), { id: task.id })).data;
    expect(reopened.task.earned).toBeNull();
    const reversal = await t.db.transaction.findUniqueOrThrow({
      where: { id: reopened.transactionId! },
    });
    expect({ exp: -reversal.exp, gold: -reversal.gold, statPoints: -reversal.statPoints }).toEqual(
      done.reward,
    );
  });

  it("lists the earned amount of several tasks with one lookup of the ledger", async () => {
    const a = (await createTask(ctx(), { title: "a", taskExp: 10 })).data;
    const b = (await createTask(ctx(), { title: "b", taskExp: 20 })).data;
    await createTask(ctx(), { title: "c" });
    await completeTask(ctx(), a.id);
    await completeTask(ctx(), b.id);
    const earned = Object.fromEntries((await listTasks(ctx())).map((x) => [x.title, x.earned]));
    expect(earned.a).toMatchObject({ exp: 10 });
    expect(earned.b).toMatchObject({ exp: 20 });
    expect(earned.c).toBeNull();
  });
});
