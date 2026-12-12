import { expect, test } from "@playwright/test";
import { PASSWORD, USER, chooseCharacter, login, t } from "./helpers";

test.describe.configure({ mode: "serial" });

test("E0 first run: / redirects to /setup, account is created, dashboard opens", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/setup/);
  await expect(page.getByRole("heading", { name: t("auth.setup.title") })).toBeVisible();

  await page.getByLabel(t("auth.setup.username")).fill(USER);
  await page.getByLabel(new RegExp(`^${t("auth.setup.password")}`)).fill(PASSWORD);
  await page.getByLabel(t("auth.setup.confirmation")).fill(PASSWORD);
  await page.getByRole("button", { name: t("auth.setup.submit") }).click();

  // New game: no character yet, so the app leads to the one-time choice (ADR 0003 D5).
  await expect(page).toHaveURL(/\/personnage\/choix/);
  await expect(page.getByRole("heading", { name: t("choice.title") })).toBeVisible();
  await expect(page.getByRole("button", { name: t("choice.submit.none") })).toBeDisabled();

  // Every other page redirects there until a character is saved.
  await page.goto("/tasks");
  await expect(page).toHaveURL(/\/personnage\/choix/);

  await chooseCharacter(page, "Personnage 3");
  await expect(page.getByRole("heading", { name: t("page.dashboard.title") }).first()).toBeVisible();

  // Chosen once: the choice page leads back to the dashboard.
  await page.goto("/personnage/choix");
  await expect(page).toHaveURL(/\/$/);
});

test("E0 setup is closed once the account exists", async ({ page }) => {
  const res = await page.goto("/setup");
  expect(res?.status()).toBe(404); // ADR 0001 D5
});

test("E0 logout, wrong password is refused, login works", async ({ page }) => {
  await login(page);
  await page.getByRole("button", { name: t("nav.logout") }).first().click();
  await expect(page).toHaveURL(/\/login/);

  await page.getByLabel(t("auth.login.username")).fill(USER);
  await page.getByLabel(t("auth.login.password")).fill("mauvais-mot-de-passe");
  await page.getByRole("button", { name: t("auth.login.submit") }).click();
  await expect(page.getByText(t("auth.login.error.invalid"))).toBeVisible();

  await login(page);
  await expect(page.getByRole("heading", { name: t("page.dashboard.title") }).first()).toBeVisible();
});

test("unauthenticated API call is refused", async ({ playwright, baseURL }) => {
  const anon = await playwright.request.newContext({ baseURL });
  const res = await anon.get("/api/player");
  expect([401, 404]).toContain(res.status());
  await anon.dispose();
});
