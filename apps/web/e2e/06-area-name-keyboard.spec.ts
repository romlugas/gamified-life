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
