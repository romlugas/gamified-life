import { expect, test } from "@playwright/test";
import { PASSWORD, USER, login, t } from "./helpers";

test.describe.configure({ mode: "serial" });

test("E0 first run: / redirects to /setup, account is created, dashboard opens", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/setup/);
  await expect(page.getByRole("heading", { name: t("auth.setup.title") })).toBeVisible();

  await page.getByLabel(t("auth.setup.username")).fill(USER);
  await page.getByLabel(new RegExp(`^${t("auth.setup.password")}`)).fill(PASSWORD);
  await page.getByLabel(t("auth.setup.confirmation")).fill(PASSWORD);
  await page.getByRole("button", { name: t("auth.setup.submit") }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: t("page.dashboard.title") }).first()).toBeVisible();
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
