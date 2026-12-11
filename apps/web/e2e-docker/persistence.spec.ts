import { expect, test } from "@playwright/test";
import { PASSWORD, USER, chooseCharacter, login, submitDialog, t } from "../e2e/helpers";

// MVP criterion: data persisted after a container restart. Phase is chosen by E2E_PHASE.
const AREA = "Persistance e2e";

test("seed: create the account and a Life Area", async ({ page }) => {
  test.skip(process.env.E2E_PHASE !== "seed");
  await page.goto("/");
  await expect(page).toHaveURL(/\/setup/);
  await page.getByLabel(t("auth.setup.username")).fill(USER);
  await page.getByLabel(new RegExp(`^${t("auth.setup.password")}`)).fill(PASSWORD);
  await page.getByLabel(t("auth.setup.confirmation")).fill(PASSWORD);
  await page.getByRole("button", { name: t("auth.setup.submit") }).click();
  await expect(page).toHaveURL(/\/personnage\/choix/);
  await chooseCharacter(page);
  await page.goto("/areas");
  await page.getByRole("button", { name: t("area.new") }).first().click();
  await page.getByLabel(t("form.name")).fill(AREA);
  await submitDialog(page);
  await expect(page.getByText(AREA).first()).toBeVisible();
});

test("verify: after restart the account and the area are still there", async ({ page }) => {
  test.skip(process.env.E2E_PHASE !== "verify");
  const setup = await page.goto("/setup");
  expect(setup?.status()).toBe(404);
  await login(page);
  await page.goto("/areas");
  await expect(page.getByText(AREA).first()).toBeVisible();
});
