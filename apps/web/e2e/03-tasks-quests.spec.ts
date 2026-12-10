import { expect, test } from "@playwright/test";
import { login, readGold, submitDialog, t } from "./helpers";

test.describe.configure({ mode: "serial" });

const QUEST = "Quête e2e";
const TASK = "Tâche e2e";

test.beforeEach(async ({ page }) => {
  await login(page);
});

test("E2 create a quest and a task linked to it", async ({ page }) => {
  await page.goto("/quests");
  await page.getByRole("button", { name: t("quest.new") }).first().click();
  await page.getByLabel(t("goal.form.title")).fill(QUEST);
  await submitDialog(page);
  await expect(page.getByText(QUEST).first()).toBeVisible();

  await page.goto("/tasks");
  await page.getByRole("button", { name: t("task.new") }).first().click();
  await page.getByLabel(t("task.form.title")).fill(TASK);
  await page.getByLabel(t("task.form.quest")).selectOption({ label: QUEST });
  await submitDialog(page);
  await expect(page.getByText(TASK).first()).toBeVisible();
});

test("E2 completing the task pays Gold and advances the quest", async ({ page }) => {
  await page.goto("/tasks");
  const gold0 = await readGold(page);
  await page.getByRole("button", { name: t("task.view.list") }).click();
  await page.getByRole("checkbox", { name: t("task.checkLabel", { name: TASK }) }).click();
  await expect.poll(() => readGold(page)).toBeGreaterThan(gold0);

  await page.goto("/quests");
  await expect(page.getByText(t("goal.progressTasks", { done: 1, total: 1 })).first()).toBeVisible();
});

test("E2 completing the quest pays a reward", async ({ page }) => {
  await page.goto("/quests");
  const gold0 = await readGold(page);
  await page.getByRole("button", { name: new RegExp(QUEST) }).first().click();
  await page.getByRole("dialog").getByLabel(t("goal.detail.stage")).selectOption({ label: t("quest.done") });
  await expect.poll(() => readGold(page)).toBeGreaterThan(gold0);
});
