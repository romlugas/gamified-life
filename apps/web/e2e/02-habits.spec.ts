import { expect, test } from "@playwright/test";
import { login, readGold, submitDialog, t } from "./helpers";

test.describe.configure({ mode: "serial" });

const AREA = "Santé e2e";
const HABIT = "Marcher e2e";

test.beforeEach(async ({ page }) => {
  await login(page);
});

test("E1 create a Life Area", async ({ page }) => {
  await page.goto("/areas");
  await page.getByRole("button", { name: t("area.new") }).first().click();
  await page.getByLabel(t("form.name")).fill(AREA);
  await submitDialog(page);
  await expect(page.getByText(AREA).first()).toBeVisible();
});

test("E1 the area is a pin on the map (desktop) and opens its detail", async ({ page }) => {
  await page.goto("/areas");
  await expect(page.getByRole("group", { name: t("map.label") })).toBeVisible();
  await page.getByRole("button", { name: new RegExp(`^Ouvrir ${AREA}, niveau`) }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: t("map.view.list") }).click();
  await expect(page.getByRole("group", { name: t("map.label") })).toHaveCount(0);
  await expect(page.getByText(AREA).first()).toBeVisible();
  await page.getByRole("button", { name: t("map.view.map") }).click();
});

test("E1 create a habit linked to the area", async ({ page }) => {
  await page.goto("/habits");
  await page.getByRole("button", { name: t("habit.new") }).first().click();
  await page.getByLabel(t("form.name")).fill(HABIT);
  await page.getByLabel(t("habit.form.area")).selectOption({ label: AREA });
  await submitDialog(page);
  await expect(page.getByText(HABIT).first()).toBeVisible();
});

test("E1 daily login bonus can be claimed once only", async ({ page }) => {
  await page.goto("/");
  const gold0 = await readGold(page);
  await page.getByRole("button", { name: /Bonus du jour/ }).click();
  await expect(page.getByRole("button", { name: t("dashboard.checkin.claimed") })).toBeDisabled();
  await expect.poll(() => readGold(page)).toBeGreaterThan(gold0);
  const gold1 = await readGold(page);
  await page.reload();
  await expect(page.getByRole("button", { name: t("dashboard.checkin.claimed") })).toBeDisabled();
  expect(await readGold(page)).toBe(gold1);
  await expect(page.getByRole("button", { name: /Bonus du jour/ })).toHaveCount(0);
});

test("E1 checking a habit updates Gold, History and the dashboard; undo reverts it", async ({ page }) => {
  await page.goto("/habits");
  const gold0 = await readGold(page);
  const row = page.locator("li, article").filter({ hasText: HABIT }).filter({ has: page.getByRole("button", { name: t("habit.execute") }) }).last();
  await row.getByRole("button", { name: t("habit.execute") }).click();
  await expect(page.getByRole("button", { name: t("habit.undoLabel", { name: HABIT }) })).toBeVisible();
  await expect.poll(() => readGold(page)).toBeGreaterThan(gold0);

  await page.goto("/history");
  await expect(page.getByText(HABIT).first()).toBeVisible();

  await page.goto("/");
  await expect(page.getByText(t("dashboard.habits.progress", { done: 1, total: 1 }))).toBeVisible();

  await page.goto("/habits");
  await page.getByRole("button", { name: t("habit.undoLabel", { name: HABIT }) }).click();
  await expect(page.getByRole("button", { name: t("habit.execute") }).first()).toBeVisible();
  await expect.poll(() => readGold(page)).toBe(gold0);
});

test("E1 a non repeatable habit cannot be checked twice the same day", async ({ page }) => {
  await page.goto("/habits");
  const exec = page.getByRole("button", { name: t("habit.execute") });
  await exec.first().click();
  await expect(page.getByText(t("habit.done")).first()).toBeVisible();
  await expect(exec).toHaveCount(0);
});
