import { expect, test } from "@playwright/test";
import { login } from "./helpers";

// ROM-250: on a 390 x 844 phone the daily bonus must be fully visible above the bottom navigation
// on the initial dashboard, without scrolling, in every theme.
const THEMES = ["dark", "light", "fantasy", "cyberpunk"] as const;

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("mobile dashboard: the daily bonus is visible above the navigation at first paint", async ({ page }) => {
  await login(page);
  await page.goto("/");

  const button = page.locator(".checkin");
  await expect(button).toBeVisible();
  await expect(button).toBeEnabled(); // unclaimed: the taller, two-line state
  for (const theme of THEMES) {
    await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/dashboard-390-${theme}.png` });
    const m = await page.evaluate(() => {
      const b = document.querySelector(".checkin")!.getBoundingClientRect();
      const nav = document.querySelector(".bottom-nav")!.getBoundingClientRect();
      const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return { top: b.top, bottom: b.bottom, navTop: nav.top, scrollY: window.scrollY, onButton: !!hit?.closest(".checkin") };
    });
    expect(m.scrollY, theme).toBe(0);
    expect(m.bottom, theme).toBeLessThanOrEqual(m.navTop);
    expect(m.onButton, theme).toBe(true);
  }
});
