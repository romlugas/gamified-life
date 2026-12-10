import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { grantGold, grantStatPoints, resetGame } from "../services/testing";

let t: TestDatabase;
vi.mock("../db", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../db")>()),
  getDb: () => t.db,
}));

class RedirectSignal extends Error {
  constructor(readonly to: string) {
    super(`redirect:${to}`);
  }
}
let signedIn = true;
vi.mock("../auth/next", () => ({
  requireSession: async () => {
    if (!signedIn) throw new RedirectSignal("/login");
    return { id: "session", expiresAt: new Date() };
  },
}));
const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => revalidatePath(...args) }));

const tasks = await import("./tasks");
const quests = await import("./quests");
const skills = await import("./skills");
const market = await import("./market");
const rewards = await import("./rewards");
const stats = await import("./stats");
const transactions = await import("./transactions");
const settings = await import("./settings");

beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(async () => {
  signedIn = true;
  revalidatePath.mockClear();
  await resetGame(t.db);
});

function data<T>(result: { ok: true; data: T } | { ok: false; error: unknown }): T {
  if (!result.ok) throw new Error(`action failed: ${JSON.stringify(result.error)}`);
  return result.data;
}

describe("tasks, quests and skills actions", () => {
  it("complete and reopen return the events and survive the server action round trip", async () => {
    const task = data(await tasks.createTaskAction({ title: "Ranger", due: "2026-12-20" }));
    revalidatePath.mockClear();
    const done = await tasks.completeTaskAction(task.id);
    expect(done).toMatchObject({
      ok: true,
      data: { reward: { exp: 100, gold: 10, statPoints: 1 } },
    });
    expect(done.ok && done.events.map((e) => e.type)).toContain("EXP_GAINED");
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(JSON.parse(JSON.stringify(done))).toEqual(done);

    expect(await tasks.completeTaskAction(task.id)).toMatchObject({
      ok: false,
      error: { code: "ALREADY_COMPLETED", message: "Déjà terminé." },
    });
    const reopened = await tasks.reopenTaskAction({ id: task.id, stage: "PENDING" });
    expect(reopened).toMatchObject({ ok: true, events: [{ type: "REVERSED" }] });
    expect(await tasks.reopenTaskAction({ id: task.id })).toMatchObject({
      ok: false,
      error: { code: "NOT_COMPLETED", message: "Cet élément n'est pas terminé." },
    });
  });

  it("covers the checklist, quests and skills", async () => {
    const task = data(await tasks.createTaskAction({ title: "T" }));
    const withItem = data(await tasks.createSubTaskAction({ taskId: task.id, title: "a" }));
    const itemId = withItem.subTasks[0]?.id ?? "";
    expect(data(await tasks.toggleSubTaskAction({ id: itemId })).subTasksDone).toBe(1);
    expect(data(await tasks.updateSubTaskAction(itemId, { title: "b" })).subTasks[0]?.title).toBe(
      "b",
    );
    expect(
      data(await tasks.reorderSubTasksAction({ taskId: task.id, ids: [itemId] })).subTasks,
    ).toHaveLength(1);
    expect(data(await tasks.deleteSubTaskAction(itemId)).subTasks).toEqual([]);
    expect(data(await tasks.setTaskStageAction({ id: task.id, stage: "PENDING" })).task.stage).toBe(
      "PENDING",
    );
    expect(data(await tasks.updateTaskAction(task.id, { title: "T2" })).title).toBe("T2");

    const quest = data(await quests.createQuestAction({ title: "Q" }));
    expect(data(await quests.completeQuestAction(quest.id)).quest).toMatchObject({
      stage: "COMPLETED",
    });
    expect(data(await quests.reopenQuestAction({ id: quest.id })).quest.stage).toBe("ADVANCING");
    expect(
      data(await quests.setQuestStageAction({ id: quest.id, stage: "QUEUED" })).quest.stage,
    ).toBe("QUEUED");
    expect(data(await quests.updateQuestAction(quest.id, { questExp: 5 })).questExp).toBe(5);

    const skill = data(await skills.createSkillAction({ title: "S" }));
    expect(data(await skills.masterSkillAction(skill.id)).skill.masteredAt).not.toBeNull();
    expect(data(await skills.reopenSkillAction({ id: skill.id })).skill.masteredAt).toBeNull();
    expect(
      data(await skills.setSkillStageAction({ id: skill.id, stage: "QUEUED" })).skill.stage,
    ).toBe("QUEUED");
    expect(data(await skills.updateSkillAction(skill.id, { skillExp: 5 })).skillExp).toBe(5);

    expect(data(await skills.deleteSkillAction(skill.id))).toEqual({ id: skill.id });
    expect(data(await quests.deleteQuestAction(quest.id))).toEqual({ id: quest.id });
    expect(data(await tasks.deleteTaskAction(task.id))).toEqual({ id: task.id });
  });

  it("reports the failing fields of an invalid payload and garbage input", async () => {
    const bad = await tasks.createTaskAction({ title: "", due: "demain" });
    expect(bad).toMatchObject({ ok: false, error: { code: "VALIDATION" } });
    expect(!bad.ok && Object.keys(bad.error.fieldErrors ?? {}).sort()).toEqual(["due", "title"]);
    expect(await tasks.setTaskStageAction("x" as never)).toMatchObject({
      ok: false,
      error: { code: "VALIDATION" },
    });
    expect(await quests.createQuestAction(null as never)).toMatchObject({
      ok: false,
      error: { code: "VALIDATION" },
    });
    expect(await tasks.createTaskAction({ title: "t", questId: "nope" })).toMatchObject({
      ok: false,
      error: { code: "VALIDATION", fieldErrors: { questId: ["Unknown quest"] } },
    });
  });
});

describe("marketplace, rewards and stats actions", () => {
  it("hides the discount code until the purchase result", async () => {
    const created = data(
      await market.createMarketItemAction({ name: "Promo", price: 100, discountCode: "SECRET-42" }),
    );
    expect(JSON.stringify(created)).not.toContain("SECRET-42");

    expect(await market.buyMarketItemAction(created.id)).toMatchObject({
      ok: false,
      error: { code: "INSUFFICIENT_GOLD", message: "Pas assez d'Or." },
    });
    expect(await t.db.transaction.count()).toBe(0);

    await grantGold(t.db, 100);
    const bought = await market.buyMarketItemAction(created.id);
    expect(bought).toMatchObject({
      ok: true,
      data: { item: { discountCode: "SECRET-42" }, price: 100 },
    });
    expect(bought.ok && bought.events.map((e) => e.type)).toEqual(["GOLD_SPENT", "ITEM_PURCHASED"]);
    expect(await market.buyMarketItemAction(created.id)).toMatchObject({
      ok: false,
      error: { code: "ALREADY_CLAIMED" },
    });
    expect(data(await market.updateMarketItemAction(created.id, { price: 5 })).price).toBe(5);
    expect(data(await market.deleteMarketItemAction(created.id))).toEqual({ id: created.id });
  });

  it("claims custom rewards", async () => {
    const reward = data(await rewards.createCustomRewardAction({ name: "Café", price: 20 }));
    expect(await rewards.claimCustomRewardAction(reward.id)).toMatchObject({
      ok: false,
      error: { code: "INSUFFICIENT_GOLD" },
    });
    await grantGold(t.db, 20);
    expect(await rewards.claimCustomRewardAction(reward.id)).toMatchObject({
      ok: true,
      data: { price: 20, reward: { claimCount: 1 } },
    });
    expect(data(await rewards.updateCustomRewardAction(reward.id, { icon: "☕" })).icon).toBe("☕");
    expect(data(await rewards.deleteCustomRewardAction(reward.id))).toEqual({ id: reward.id });
  });

  it("upgrades stats and manages attributes", async () => {
    const created = data(await stats.createStatAttributeAction({ name: "Créativité" }));
    expect(await stats.upgradeStatAction(created.id)).toMatchObject({
      ok: false,
      error: { code: "INSUFFICIENT_STAT_POINTS", message: "Pas assez de points de statistique." },
    });
    await grantStatPoints(t.db, 2);
    const upgraded = await stats.upgradeStatAction(created.id);
    expect(upgraded).toMatchObject({ ok: true, data: { from: 0, to: 1, cost: 1, wallet: 1 } });
    expect(upgraded.ok && upgraded.events).toEqual([
      { type: "STAT_UPGRADED", attributeId: created.id, from: 0, to: 1, cost: 1 },
    ]);
    expect(await stats.deleteStatAttributeAction(created.id)).toMatchObject({
      ok: false,
      error: { code: "HAS_HISTORY" },
    });
    expect(data(await stats.updateStatAttributeAction(created.id, { name: "Création" })).name).toBe(
      "Création",
    );
  });
});

describe("history and settings actions", () => {
  it("lists the history without revalidating pages", async () => {
    await grantGold(t.db, 5);
    revalidatePath.mockClear();
    const page = await transactions.listTransactionsAction({ direction: "EARN" });
    expect(page).toMatchObject({ ok: true, data: { totals: { goldIn: 5 } } });
    expect(revalidatePath).not.toHaveBeenCalled();
    expect(await transactions.listTransactionsAction()).toMatchObject({ ok: true });
    expect(await transactions.listTransactionsAction({ limit: 0 })).toMatchObject({
      ok: false,
      error: { code: "VALIDATION" },
    });
  });

  it("updates settings and ranks, and refuses bad thresholds with the fields", async () => {
    expect(data(await settings.updateSettingsAction({ theme: "fantasy" })).theme).toBe("fantasy");
    expect(await settings.updateSettingsAction({ theme: "neon" as never })).toMatchObject({
      ok: false,
      error: { code: "VALIDATION" },
    });
    const current = data(await settings.updateSettingsAction({ sceneMode: "on" })).ranks;
    const bad = current.map((r) => (r.tier === 4 ? { ...r, minLevel: 1 } : r));
    expect(await settings.updateRanksAction(bad)).toMatchObject({
      ok: false,
      error: {
        code: "VALIDATION",
        fieldErrors: { "ranks.4.minLevel": ["Doit être supérieur à 10."] },
      },
    });
    const renamed = current.map((r) => (r.tier === 1 ? { ...r, name: "Gamin" } : r));
    expect(data(await settings.updateRanksAction(renamed)).ranks[0]?.name).toBe("Gamin");
    expect(data(await settings.resetRanksAction()).ranks[0]?.name).toBe("Novice");
  });

  it("every new action refuses to run without a session and writes nothing", async () => {
    signedIn = false;
    const calls = [
      () => tasks.completeTaskAction("x"),
      () => tasks.createTaskAction({ title: "x" }),
      () => quests.completeQuestAction("x"),
      () => skills.masterSkillAction("x"),
      () => market.buyMarketItemAction("x"),
      () => rewards.claimCustomRewardAction("x"),
      () => stats.upgradeStatAction("x"),
      () => transactions.listTransactionsAction(),
      () => settings.updateSettingsAction({ theme: "light" }),
      () => settings.updateRanksAction([]),
    ];
    for (const call of calls) await expect(call()).rejects.toBeInstanceOf(RedirectSignal);
    expect(await t.db.task.count()).toBe(0);
    expect((await t.db.setting.findUniqueOrThrow({ where: { key: "theme" } })).value).toBe("dark");
  });
});
