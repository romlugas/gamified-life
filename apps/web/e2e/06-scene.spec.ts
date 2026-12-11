import { expect, test, type Page } from "@playwright/test";
import { login, readGold, submitDialog, t } from "./helpers";

// E10, E11, E13 of docs/qa/test-plan.md: the 2D fallback without WebGL, the "3D scene" setting
// and the 3D canvas with WebGL (software rendering in headless Chromium).
// ROM-240: the 3D dashboard scene is gone (hero band with illustrations); these tests are skipped
// until ROM-241 deletes this file together with the 3D code.
test.describe.configure({ mode: "serial" });

const AREA = "Scène e2e";
const HABIT = "Étirements e2e";

const canvas = (page: Page) => page.locator(".scene3d canvas");

/** Makes WebGL unavailable, as on a device without GPU support. */
async function disableWebGL(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
      return (original as (...args: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
}

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  return errors;
}

async function setSceneMode(page: Page, mode: "auto" | "on" | "off"): Promise<void> {
  await page.goto("/settings");
  const radio = page.locator("#scene").getByRole("radio", { name: t(`settings.scene.${mode}`), exact: true });
  await radio.check();
  await expect(radio).toBeChecked();
}

test.skip("seed: an area and a habit for the scene tests", async ({ page }) => {
  await login(page);
  await page.goto("/areas");
  await page.getByRole("button", { name: t("area.new") }).first().click();
  await page.getByLabel(t("form.name")).fill(AREA);
  await submitDialog(page);
  await expect(page.getByText(AREA).first()).toBeVisible();
  await page.goto("/habits");
  await page.getByRole("button", { name: t("habit.new") }).first().click();
  await page.getByLabel(t("form.name")).fill(HABIT);
  await page.getByLabel(t("habit.form.area")).selectOption({ label: AREA });
  await submitDialog(page);
  await expect(page.getByText(HABIT).first()).toBeVisible();
});

test.skip("E10 without WebGL the dashboard shows the 2D scene and a habit tick still works", async ({ page }) => {
  const errors = collectErrors(page);
  await disableWebGL(page);
  await login(page);
  await page.goto("/");
  const scene = page.getByRole("region", { name: t("dashboard.scene.label") });
  await expect(scene).toBeVisible();
  await expect(scene.locator(".scene__rings li").filter({ hasText: AREA })).toBeVisible();
  await expect(canvas(page)).toHaveCount(0);

  const gold0 = await readGold(page);
  await page.goto("/habits");
  const row = page.locator("li, article").filter({ hasText: HABIT }).filter({ has: page.getByRole("button", { name: t("habit.execute") }) }).last();
  await row.getByRole("button", { name: t("habit.execute") }).click();
  await expect.poll(() => readGold(page)).toBeGreaterThan(gold0);

  await page.goto("/");
  await expect(scene.locator(".scene__rings li").filter({ hasText: AREA })).toBeVisible();
  await expect(canvas(page)).toHaveCount(0);
  expect(errors, errors.join("\n")).toEqual([]);

  await page.goto("/habits");
  await page.getByRole("button", { name: t("habit.undoLabel", { name: HABIT }) }).click();
  await expect(page.getByRole("button", { name: t("habit.execute") }).first()).toBeVisible();
});

test.skip("E11 setting 'off' gives the 2D scene even with WebGL, and survives a reload", async ({ page }) => {
  await login(page);
  await setSceneMode(page, "off");
  await page.goto("/");
  await expect(page.getByRole("region", { name: t("dashboard.scene.label") })).toBeVisible();
  await expect(canvas(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("region", { name: t("dashboard.scene.label") })).toBeVisible();
  await expect(canvas(page)).toHaveCount(0);
  await page.goto("/settings");
  await expect(page.locator("#scene").getByRole("radio", { name: t("settings.scene.off"), exact: true })).toBeChecked();
});

test.skip("E13 with WebGL the 3D canvas is shown, with no console error and none on /login", async ({ page, browser }) => {
  const errors = collectErrors(page);
  await login(page);
  await setSceneMode(page, "on");
  await page.goto("/");
  await expect(canvas(page)).toHaveCount(1, { timeout: 20_000 });
  // The same data stays available as text for screen readers.
  await expect(page.getByRole("region", { name: t("dashboard.scene.label") })).toBeAttached();
  await page.reload();
  await expect(canvas(page)).toHaveCount(1, { timeout: 20_000 });
  expect(errors, errors.join("\n")).toEqual([]);

  // A fresh context has no session. clearCookies() on the logged-in page is racy: late RSC
  // prefetch responses re-set the rolling cookie, which is still valid on the server.
  const anonymous = await browser.newContext({ baseURL: test.info().project.use.baseURL });
  try {
    const loginPage = await anonymous.newPage();
    await loginPage.goto("/login");
    await expect(loginPage).toHaveURL(/\/login/);
    await expect(canvas(loginPage)).toHaveCount(0);
  } finally {
    await anonymous.close();
  }
});

test.skip("restore the default scene setting", async ({ page }) => {
  await login(page);
  await setSceneMode(page, "auto");
});
