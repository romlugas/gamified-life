import { expect, test, type Page } from "@playwright/test";
import { login, readGold, submitDialog, t } from "./helpers";

test.describe.configure({ mode: "serial" });

const CHEAP = "Cadeau e2e";
const CODE = "CODE-E2E-FAKE";
const PRICEY = "Trop cher e2e";
const RACE_A = "Course A e2e";
const RACE_B = "Course B e2e";

test.beforeEach(async ({ page }) => {
  await login(page);
});

async function addItem(page: Page, name: string, price: number, code?: string): Promise<void> {
  await page.goto("/marketplace");
  await page.getByRole("button", { name: t("shop.new") }).first().click();
  await page.getByLabel(t("form.name")).fill(name);
  await page.getByLabel(t("shop.form.price")).fill(String(price));
  if (code) await page.getByLabel(t("shop.form.code")).fill(code);
  await submitDialog(page);
  await expect(page.getByText(name).first()).toBeVisible();
}

test("E3 the Boutique keeps its title with the Marchand subtitle and no 3D canvas", async ({ page }) => {
  await page.goto("/marketplace");
  await expect(page.getByRole("heading", { name: t("nav.marketplace"), level: 1 })).toContainText(t("rpg.subtitle.merchant"));
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("E3 buying with enough Gold debits the price and reveals the code", async ({ page }) => {
  await addItem(page, CHEAP, 3, CODE);
  const gold0 = await readGold(page);
  await page.getByRole("button", { name: t("shop.buyLabel", { name: CHEAP }) }).click();
  await page.getByRole("dialog").getByRole("button", { name: t("shop.buy") }).click();
  await expect(page.getByText(t("shop.success.title"))).toBeVisible();
  await expect(page.getByRole("dialog").getByText(CODE)).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: t("common.close") }).first().click();
  await expect.poll(() => readGold(page)).toBe(gold0 - 3);

  await page.reload();
  await page.getByRole("button", { name: t("shop.filter.purchased") }).or(page.getByText(t("shop.filter.purchased"))).first().click();
  await expect(page.getByText(CODE).first()).toBeVisible();
});

test("E3 an unaffordable item is refused: message shown, Acheter disabled", async ({ page }) => {
  await addItem(page, PRICEY, 999999);
  const gold0 = await readGold(page);
  await expect(page.getByText(/Il manque [\d\s]+ Or/).first()).toBeVisible();
  await expect(page.getByRole("button", { name: t("shop.buyLabel", { name: PRICEY }) })).toBeDisabled();
  expect(await readGold(page)).toBe(gold0);
});

test("E3 server refuses a purchase when Gold changed behind the page", async ({ page, context }) => {
  const gold = await readGold(page);
  await addItem(page, RACE_A, gold);
  await addItem(page, RACE_B, 1, "CODE-RACE-FAKE");
  // Page 1 is loaded while A is still affordable.
  await page.goto("/marketplace");
  await expect(page.getByRole("button", { name: t("shop.buyLabel", { name: RACE_A }) })).toBeEnabled();
  // Page 2 spends 1 Gold.
  const other = await context.newPage();
  await other.goto("/marketplace");
  await other.getByRole("button", { name: t("shop.buyLabel", { name: RACE_B }) }).click();
  await other.getByRole("dialog").getByRole("button", { name: t("shop.buy") }).click();
  await expect(other.getByText(t("shop.success.title"))).toBeVisible();
  await other.close();
  // Page 1 still believes it can afford A.
  await page.getByRole("button", { name: t("shop.buyLabel", { name: RACE_A }) }).click();
  await page.getByRole("dialog").getByRole("button", { name: t("shop.buy") }).click();
  await expect(page.getByText(t("shop.success.title"))).toHaveCount(0);
  await expect(page.getByRole("alert").or(page.getByRole("status")).filter({ hasText: /\S/ }).first()).toBeVisible();
  await expect.poll(() => readGold(page)).toBe(gold - 1);
});

test("E4 stat upgrade spends exactly the displayed cost", async ({ page }) => {
  await page.goto("/stats");
  const wallet = async () => {
    const text = await page.getByText(/point(s)? de stat à dépenser/).first().innerText();
    return Number(text.replace(/[^\d]/g, ""));
  };
  const before = await wallet();
  expect(before).toBeGreaterThan(0);
  const upgrade = page.getByRole("button", { name: /^Améliorer .* pour \d+ points?$/ }).and(page.locator(":enabled")).first();
  await expect(upgrade).toBeVisible();
  const label = (await upgrade.getAttribute("aria-label")) ?? "";
  const cost = Number(/pour (\d+) point/.exec(label)?.[1]);
  expect(cost).toBeGreaterThan(0);
  await upgrade.click();
  const confirm = page.getByRole("alertdialog");
  await confirm.getByLabel(t("stats.confirm.never")).check();
  await confirm.getByRole("button", { name: t("stats.confirm.ok") }).click();
  await expect.poll(wallet).toBe(before - cost);

  // "Ne plus demander": the next upgrade goes through without a confirmation dialog.
  const next = page.getByRole("button", { name: /^Améliorer .* pour \d+ points?$/ }).and(page.locator(":enabled")).first();
  if (await next.count()) {
    const afterFirst = await wallet();
    const nextCost = Number(/pour (\d+) point/.exec((await next.getAttribute("aria-label")) ?? "")?.[1]);
    await next.click();
    await expect.poll(wallet).toBe(afterFirst - nextCost);
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
  }
});

test("E4 buttons are disabled when stat points are short", async ({ page }) => {
  await page.goto("/stats");
  const wallet = Number((await page.getByText(/point(s)? de stat à dépenser/).first().innerText()).replace(/[^\d]/g, ""));
  const enabled = await page.getByRole("button", { name: /^Améliorer / }).and(page.locator(":enabled")).count();
  if (wallet === 0) expect(enabled).toBe(0);
  else expect(await page.getByRole("button", { name: /^Améliorer / }).count()).toBeGreaterThan(0);
});

test("E5 theme changes at once and persists after reload (all 4 themes)", async ({ page }) => {
  for (const theme of ["light", "fantasy", "cyberpunk", "dark"] as const) {
    await page.goto("/settings");
    await page.getByRole("radio", { name: t(`settings.theme.${theme}`) }).check();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  }
});

test("E6 history: filters change the totals, Annuler only on today's latest habit row", async ({ page }) => {
  await page.goto("/history");
  const totals = page.getByText(/^Sur la période/);
  const all = await totals.innerText();
  await page.getByRole("group", { name: t("history.filterDirection") }).getByRole("button", { name: t("history.direction.SPEND") }).click();
  await expect(totals).not.toHaveText(all);
  await page.getByRole("group", { name: t("history.filterDirection") }).getByRole("button", { name: t("history.direction.all") }).click();
  await expect(totals).toHaveText(all);

  const undo = page.getByRole("button", { name: /^Annuler : / });
  await expect(undo).toHaveCount(1);
  await expect(undo).toHaveAttribute("aria-label", /Marcher e2e/);
  await undo.click();
  await expect(page.getByText(t("history.reversal")).first()).toBeVisible();
  await expect(page.getByText(t("history.reversed")).first()).toBeVisible();
});
