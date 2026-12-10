import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AVATAR_ID } from "../seed";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { createArea } from "./areas";
import { recomputeTotals } from "./ledger";
import {
  completeQuest,
  createQuest,
  deleteQuest,
  getQuest,
  listQuests,
  reopenQuest,
  setQuestStage,
  updateQuest,
} from "./quests";
import {
  createSkill,
  deleteSkill,
  getSkill,
  listSkills,
  masterSkill,
  reopenSkill,
  setSkillStage,
  updateSkill,
} from "./skills";
import { completeTask, createTask, reopenTask } from "./tasks";
import { ctxAt, expectCode, resetGame } from "./testing";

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

describe("quests", () => {
  it("applies the defaults (500 EXP, Normal) and previews the reward", async () => {
    const { data } = await createQuest(ctx(), { title: "Courir un marathon" });
    expect(data).toMatchObject({
      stage: "CAPTURE",
      difficulty: "NORMAL",
      questExp: 500,
      completedAt: null,
      deadline: null,
      taskCount: 0,
      completedTaskCount: 0,
      progress: 0,
      reward: { exp: 500, gold: 50, statPoints: 5 },
    });
  });

  it("progress = completed linked tasks / linked tasks, and follows complete and reopen", async () => {
    const quest = (await createQuest(ctx(), { title: "Marathon" })).data;
    const tasks = [];
    for (const title of ["a", "b", "c", "d"]) {
      tasks.push((await createTask(ctx(), { title, questId: quest.id })).data);
    }
    await createTask(ctx(), { title: "sans quête" });
    expect(await getQuest(ctx(), quest.id)).toMatchObject({ taskCount: 4, progress: 0 });

    await completeTask(ctx(), tasks[0]!.id);
    expect(await getQuest(ctx(), quest.id)).toMatchObject({
      taskCount: 4,
      completedTaskCount: 1,
      progress: 0.25,
    });
    await completeTask(ctx(), tasks[1]!.id);
    await completeTask(ctx(), tasks[2]!.id);
    expect((await getQuest(ctx(), quest.id)).progress).toBe(0.75);
    await reopenTask(ctx(), { id: tasks[2]!.id });
    expect((await getQuest(ctx(), quest.id)).progress).toBe(0.5);

    const listed = await listQuests(ctx());
    expect(listed).toHaveLength(1);
    expect(listed[0]).toMatchObject({ taskCount: 4, completedTaskCount: 2, progress: 0.5 });
  });

  it("progress is computed per quest in a list", async () => {
    const a = (await createQuest(ctx(), { title: "A" })).data;
    const b = (await createQuest(ctx(), { title: "B" })).data;
    const ta = (await createTask(ctx(), { title: "ta", questId: a.id })).data;
    await createTask(ctx(), { title: "tb1", questId: b.id });
    await createTask(ctx(), { title: "tb2", questId: b.id });
    await completeTask(ctx(), ta.id);
    const byId = new Map((await listQuests(ctx())).map((q) => [q.id, q]));
    expect(byId.get(a.id)?.progress).toBe(1);
    expect(byId.get(b.id)?.progress).toBe(0);
    expect(byId.get(b.id)?.taskCount).toBe(2);
  });

  it("completing pays once, whatever the progress; reopening restores the totals", async () => {
    const area = (await createArea(ctx(), { name: "Corps" })).data;
    const quest = (
      await createQuest(ctx(), { title: "Marathon", difficulty: "HARD", lifeAreaId: area.id })
    ).data;
    await createTask(ctx(), { title: "jamais fait", questId: quest.id });

    const { data, events } = await completeQuest(ctx(), quest.id);
    // Hard, 500 EXP: +750 EXP, +75 Gold, +8 SP (spec §11), with zero progress.
    expect(data.reward).toEqual({ exp: 750, gold: 75, statPoints: 8 });
    expect(data.quest).toMatchObject({ stage: "COMPLETED", progress: 0 });
    expect(data.quest.completedAt).toBe("2026-12-10T10:00:00.000Z");
    expect(events.map((e) => e.type)).toContain("EXP_GAINED");
    expect(await avatar()).toMatchObject({ totalExp: 750, gold: 75, statPoints: 8 });
    expect((await t.db.transaction.findFirstOrThrow()).source).toBe("QUEST");
    expect(await t.db.notification.count({ where: { kind: "QUEST" } })).toBe(1);

    await expectCode(completeQuest(ctx(), quest.id), "ALREADY_COMPLETED");
    expect(await t.db.transaction.count()).toBe(1);

    const reopened = await reopenQuest(ctx(), { id: quest.id });
    expect(reopened.data.quest).toMatchObject({ stage: "ADVANCING", completedAt: null });
    expect(reopened.events).toEqual([{ type: "REVERSED", transactionId: data.transactionId }]);
    expect(await avatar()).toMatchObject({ totalExp: 0, gold: 0, statPoints: 0 });
    expect((await t.db.lifeArea.findUniqueOrThrow({ where: { id: area.id } })).totalExp).toBe(0);
    expect(await recomputeTotals(ctx())).toMatchObject({ avatarChanged: false, areasChanged: 0 });
    await expectCode(reopenQuest(ctx(), { id: quest.id }), "NOT_COMPLETED");
    await expectCode(reopenQuest(ctx(), { id: quest.id, stage: "PENDING" }), "VALIDATION");
  });

  it("changes stages: QUEUED is a quest stage, PENDING is not", async () => {
    const quest = (await createQuest(ctx(), { title: "Q", stage: "QUEUED" })).data;
    expect(quest.stage).toBe("QUEUED");
    expect(
      (await setQuestStage(ctx(), { id: quest.id, stage: "ADVANCING" })).data.quest.stage,
    ).toBe("ADVANCING");
    await expectCode(
      setQuestStage(ctx(), { id: quest.id, stage: "PENDING" as never }),
      "VALIDATION",
    );
    await expectCode(createQuest(ctx(), { title: "x", stage: "COMPLETED" } as never), "VALIDATION");
    expect(await t.db.transaction.count()).toBe(0);
    // Completing through the stage change is the same as completeQuest.
    const done = await setQuestStage(ctx(), { id: quest.id, stage: "COMPLETED" });
    expect(done.data.reward).toEqual({ exp: 500, gold: 50, statPoints: 5 });
    const back = await setQuestStage(ctx(), { id: quest.id, stage: "QUEUED" });
    expect(back.data.quest.stage).toBe("QUEUED");
    expect(await avatar()).toMatchObject({ totalExp: 0 });
  });

  it("updates, validates links and deletes without touching the linked tasks or the ledger", async () => {
    const quest = (await createQuest(ctx(), { title: "Q", deadline: "2026-12-31" })).data;
    expect(quest.deadline).toBe("2026-12-31T00:00:00.000Z");
    expect((await updateQuest(ctx(), quest.id, { questExp: 200, title: "Q2" })).data).toMatchObject(
      {
        questExp: 200,
        title: "Q2",
        reward: { exp: 200, gold: 20, statPoints: 5 },
      },
    );
    await expectCode(updateQuest(ctx(), quest.id, {}), "VALIDATION");
    await expectCode(updateQuest(ctx(), quest.id, { lifeAreaId: "nope" }), "VALIDATION");
    await expectCode(updateQuest(ctx(), "nope", { title: "x" }), "NOT_FOUND");
    await expectCode(createQuest(ctx(), { title: "x", skillExp: 5 } as never), "VALIDATION");

    const task = (await createTask(ctx(), { title: "t", questId: quest.id })).data;
    await completeQuest(ctx(), quest.id);
    await deleteQuest(ctx(), quest.id);
    expect(await listQuests(ctx())).toEqual([]);
    expect((await t.db.task.findUniqueOrThrow({ where: { id: task.id } })).questId).toBeNull();
    expect(await t.db.transaction.count()).toBe(1);
    await expectCode(deleteQuest(ctx(), quest.id), "NOT_FOUND");
  });
});

describe("skills", () => {
  it("masters a skill: God Mode pays 2500 EXP, 250 Gold, 25 SP and sets masteredAt", async () => {
    const skill = (await createSkill(ctx(), { title: "Piano", difficulty: "GOD_MODE" })).data;
    expect(skill).toMatchObject({ skillExp: 1000, masteredAt: null });
    expect(skill).not.toHaveProperty("completedAt");
    const { data } = await masterSkill(ctx(), skill.id);
    expect(data.reward).toEqual({ exp: 2500, gold: 250, statPoints: 25 });
    expect(data.skill).toMatchObject({
      stage: "COMPLETED",
      masteredAt: "2026-12-10T10:00:00.000Z",
    });
    expect((await t.db.transaction.findFirstOrThrow()).source).toBe("SKILL");
    expect(await t.db.notification.count({ where: { kind: "SKILL" } })).toBe(1);
    await expectCode(masterSkill(ctx(), skill.id), "ALREADY_COMPLETED");

    const reopened = await reopenSkill(ctx(), { id: skill.id, stage: "QUEUED" });
    expect(reopened.data.skill).toMatchObject({ stage: "QUEUED", masteredAt: null });
    expect(await avatar()).toMatchObject({ totalExp: 0, gold: 0, statPoints: 0 });
    expect(await recomputeTotals(ctx())).toMatchObject({ avatarChanged: false });
  });

  it("has its own progress from tasks linked with skillId, apart from quests", async () => {
    const skill = (await createSkill(ctx(), { title: "Piano" })).data;
    const quest = (await createQuest(ctx(), { title: "Q" })).data;
    const a = (await createTask(ctx(), { title: "gammes", skillId: skill.id })).data;
    await createTask(ctx(), { title: "morceau", skillId: skill.id });
    await createTask(ctx(), { title: "autre", questId: quest.id });
    await completeTask(ctx(), a.id);
    const [listed] = await listSkills(ctx());
    expect(listed).toMatchObject({ taskCount: 2, completedTaskCount: 1, progress: 0.5 });
    expect((await listQuests(ctx()))[0]).toMatchObject({ taskCount: 1, completedTaskCount: 0 });
  });

  it("updates, changes stage, validates and deletes", async () => {
    const skill = (await createSkill(ctx(), { title: "Piano", stage: "ADVANCING" })).data;
    expect(skill.stage).toBe("ADVANCING");
    expect((await updateSkill(ctx(), skill.id, { skillExp: 300 })).data.reward.exp).toBe(300);
    expect((await setSkillStage(ctx(), { id: skill.id, stage: "QUEUED" })).data.skill.stage).toBe(
      "QUEUED",
    );
    await expectCode(updateSkill(ctx(), skill.id, { questExp: 1 } as never), "VALIDATION");
    await expectCode(createSkill(ctx(), { title: "x", skillExp: -1 }), "VALIDATION");
    await expectCode(setSkillStage(ctx(), { id: "nope", stage: "QUEUED" }), "NOT_FOUND");
    await deleteSkill(ctx(), skill.id);
    expect(await listSkills(ctx())).toEqual([]);
  });
});

describe("earned (the paid reward)", () => {
  it("keeps what a quest paid after an edit, and is null unless completed", async () => {
    const quest = (await createQuest(ctx(), { title: "Q" })).data;
    expect(quest.earned).toBeNull();
    const done = (await completeQuest(ctx(), quest.id)).data;
    expect(done.quest.earned).toEqual({ exp: 500, gold: 50, statPoints: 5 });
    const edited = (await updateQuest(ctx(), quest.id, { questExp: 100 })).data;
    expect(edited.reward.exp).toBe(100);
    expect(edited.earned).toEqual({ exp: 500, gold: 50, statPoints: 5 });
    expect((await listQuests(ctx()))[0]?.earned).toEqual({ exp: 500, gold: 50, statPoints: 5 });
    expect((await reopenQuest(ctx(), { id: quest.id })).data.quest.earned).toBeNull();
  });

  it("keeps what a skill paid after an edit, and is null unless mastered", async () => {
    const skill = (await createSkill(ctx(), { title: "Piano" })).data;
    expect(skill.earned).toBeNull();
    const done = (await masterSkill(ctx(), skill.id)).data;
    const paid = done.skill.earned;
    expect(paid).toEqual(done.reward);
    await updateSkill(ctx(), skill.id, { skillExp: 7 });
    expect((await getSkill(ctx(), skill.id)).earned).toEqual(paid);
    expect((await listSkills(ctx()))[0]?.earned).toEqual(paid);
  });
});
