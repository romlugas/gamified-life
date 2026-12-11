import { expect, test } from "@playwright/test";
import { login, submitDialog, t } from "./helpers";

// ROM-253: a keyboard user can reveal the complete name of a shortened life-area tile in place.
const NAME = "Persistance QA auxiliaire avec étiquette très longue 01";

for (const [width, height] of [[390, 844], [1366, 900]] as const) {
  test(`dashboard: Tab reaches a long area tile name and reveals it in full at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await login(page);
    await page.goto("/areas");
    await page.getByRole("button", { name: t("area.new") }).first().click();
    await page.getByLabel(t("form.name")).fill(NAME);
    await submitDialog(page);
    await page.goto("/");
    const toggle = page.locator(`.area-tile .area-card__name--toggle[title="${NAME}"]`).first();
    await page.waitForLoadState("networkidle");
    await expect(toggle).toBeVisible();
    let reached = false;
    for (let i = 0; i < 60 && !reached; i++) {
      await page.keyboard.press("Tab");
      reached = await toggle.evaluate((el) => el === document.activeElement);
    }
    expect(reached).toBe(true);
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveText(NAME);
    const box = await toggle.boundingBox();
    const nav = await page.locator("nav.bottom-nav, .bottom-nav").first().boundingBox().catch(() => null);
    if (nav && width < 1024 && box) expect(box.y + box.height).toBeLessThanOrEqual(nav.y + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `/tmp/rom253-${width}.png` });
  });
}

test("dashboard: second long area name stays fully inside the strip at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  for (const n of ["02", "03"]) {
    await page.goto("/areas");
    await page.getByRole("button", { name: t("area.new") }).first().click();
    await page.getByLabel(t("form.name")).fill(NAME.replace("01", n));
    await submitDialog(page);
  }
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const toggles = page.locator(".area-tile .area-card__name--toggle");
  const second = toggles.nth(1);
  await expect(second).toBeVisible();
  let reached = false;
  for (let i = 0; i < 60 && !reached; i++) {
    await page.keyboard.press("Tab");
    reached = await second.evaluate((el) => el === document.activeElement);
  }
  expect(reached).toBe(true);
  await page.keyboard.press("Enter");
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await page.waitForTimeout(600);
  const box = (await second.boundingBox())!;
  const strip = (await page.locator(".area-strip").boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(strip.x - 1);
  expect(box.x + box.width).toBeLessThanOrEqual(strip.x + strip.width + 1);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  await page.screenshot({ path: "/tmp/rom253-390-second-open.png" });
});

// ROM-256: WCAG 2.5.3 Label in Name - the accessible name of a collapsed tile contains its visible (shortened) text.
test("dashboard: collapsed long area tile accessible name contains its visible label", async ({ page }) => {
  await login(page);
  await page.goto("/areas");
  await page.getByRole("button", { name: t("area.new") }).first().click();
  await page.getByLabel(t("form.name")).fill(NAME);
  await submitDialog(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const toggles = page.locator('.area-tile .area-card__name--toggle[data-open="false"]');
  await expect(toggles.first()).toBeVisible();
  let sawCreated = false;
  for (const toggle of await toggles.all()) {
    const visible = ((await toggle.textContent()) ?? "").trim();
    const label = (await toggle.getAttribute("aria-label")) ?? "";
    expect(visible.length).toBeGreaterThan(0);
    expect(label.startsWith(visible)).toBe(true);
    const full = (await toggle.getAttribute("title")) ?? "";
    expect(label).toBe(`${visible}. ${full}`);
    if (full === NAME) sawCreated = true;
  }
  expect(sawCreated).toBe(true);
});
