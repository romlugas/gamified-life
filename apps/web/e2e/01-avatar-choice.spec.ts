import { expect, test } from "@playwright/test";
import { login, readGold, readLevel, t } from "./helpers";

test.describe.configure({ mode: "serial" });

// 01-auth already chose the third character on the fresh game. This spec checks the character sheet and the change
// in Paramètres (rpg-screens.md sections 5 and 7).

test("the character sheet shows the chosen character", async ({ page }) => {
  await login(page);
  await page.goto("/personnage");
  await expect(page.getByRole("heading", { name: t("sheet.title") })).toBeVisible();
  await expect(page.getByRole("heading", { name: t("character.you") })).toBeVisible();
  // Level 1: only the first appearance is unlocked.
  await expect(page.getByText(t("sheet.road.unlocked", { rank: "Novice", level: 1 }))).toHaveCount(1);
  await expect(page.getByText(/Apparence verrouillée/)).toHaveCount(4);
});

test("« Personnage » is in the navigation", async ({ page }) => {
  await login(page);
  await page.goto("/");
  await page.getByRole("navigation", { name: t("nav.main") }).getByRole("link", { name: t("nav.character") }).click();
  await expect(page).toHaveURL(/\/personnage$/);
});

test("changing the character in Paramètres keeps level and Gold", async ({ page }) => {
  await login(page);
  const level = await readLevel(page);
  const gold = await readGold(page);

  await page.goto("/settings");
  await page.getByRole("button", { name: t("settings.character.change") }).click();
  const dialog = page.getByRole("dialog", { name: t("settings.character.dialogTitle") });
  await dialog.getByRole("radio", { name: /^Personnage 2$/ }).check({ force: true });
  await dialog.getByRole("button", { name: t("settings.character.confirm") }).click();
  await expect(page.getByText(t("settings.character.saved"))).toBeVisible();

  await page.goto("/personnage");
  await expect(page.getByRole("heading", { name: t("character.you") })).toBeVisible();
  expect(await readLevel(page)).toBe(level);
  expect(await readGold(page)).toBe(gold);
});
