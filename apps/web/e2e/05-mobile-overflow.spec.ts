import { expect, test } from "@playwright/test";
import { login, submitDialog, t } from "./helpers";

// ROM-212 / ROM-211: no screen may scroll horizontally on a phone, in any theme.
const THEMES = ["dark", "light", "fantasy", "cyberpunk"] as const;
const WIDTHS = [360, 375, 390] as const;
const SCREENS = ["/", "/areas", "/habits", "/tasks", "/quests", "/skills", "/notifications", "/personnage", "/settings"] as const;

const AREAS = ["Corps overflow", "Esprit overflow", "Social overflow"];
const HABITS = ["Courir overflow", "Lire overflow", "Appeler overflow"];

test("mobile: no horizontal overflow on any screen, theme and phone width", async ({ page }) => {
  test.setTimeout(120_000);
  await login(page);

  for (const name of AREAS) {
    await page.goto("/areas");
    await page.getByRole("button", { name: t("area.new") }).first().click();
    await page.getByLabel(t("form.name")).fill(name);
    await submitDialog(page);
    await expect(page.getByText(name).first()).toBeVisible();
  }
  for (const [i, name] of HABITS.entries()) {
    await page.goto("/habits");
    await page.getByRole("button", { name: t("habit.new") }).first().click();
    await page.getByLabel(t("form.name")).fill(name);
    await page.getByLabel(t("habit.form.area")).selectOption({ label: AREAS[i] });
    await submitDialog(page);
    await expect(page.getByText(name).first()).toBeVisible();
  }

  const overflowing: string[] = [];
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    for (const screen of SCREENS) {
      await page.goto(screen);
      await expect(page.locator("main, [role=main]").first()).toBeVisible();
      for (const theme of THEMES) {
        await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
        const m = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
        }));
        if (m.scroll > m.client) overflowing.push(`${screen} ${theme} ${width}px: scrollWidth ${m.scroll} > clientWidth ${m.client}`);
      }
    }
  }
  expect(overflowing, overflowing.join("\n")).toEqual([]);
});

// ROM-255: the accessible name of a bottom-navigation link must contain its visible label (WCAG 2.5.3).
test("mobile: the bottom navigation link named « Accueil » is the dashboard link", async ({ page }) => {
  await login(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const screen of ["/", "/areas"]) {
    await page.goto(screen);
    const link = page.getByRole("navigation", { name: t("nav.mobile") }).getByRole("link", { name: /Accueil/ });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "/");
  }
});
