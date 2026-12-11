import { expect, test } from "@playwright/test";
import { login, readGold, submitDialog, t } from "./helpers";

test.describe.configure({ mode: "serial" });

const QUEST = "Quête e2e";
const TASK = "Tâche e2e";
const LOOSE = "Tâche seule e2e";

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

test("E2 « Ajouter un objectif » opens the task form with the quest preset", async ({ page }) => {
  await page.goto("/quests");
  await page.getByRole("button", { name: t("journal.objectives.add") }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByLabel(t("task.form.quest"))).not.toHaveValue("");
  await page.keyboard.press("Escape");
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

test("E2 the journal lists a task without a quest and lets it be completed", async ({ page }) => {
  await page.goto("/tasks");
  await page.getByRole("button", { name: t("task.new") }).first().click();
  await page.getByLabel(t("task.form.title")).fill(LOOSE);
  await submitDialog(page);
  await expect(page.getByText(LOOSE).first()).toBeVisible();

  await page.goto("/quests");
  await expect(page.getByRole("heading", { name: t("page.quests.title"), level: 1 })).toContainText(t("rpg.subtitle.journal"));
  await expect(page.getByRole("heading", { name: new RegExp(t("journal.orphans.title")) })).toBeVisible();
  const gold0 = await readGold(page);
  await page.getByRole("checkbox", { name: t("journal.objective.toggle", { name: LOOSE }) }).click();
  await expect.poll(() => readGold(page)).toBeGreaterThan(gold0);
});
