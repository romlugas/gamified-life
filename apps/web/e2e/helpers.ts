import { expect, type Page } from "@playwright/test";
import { fr } from "../src/i18n/fr";

export type Key = keyof typeof fr;

/** French UI string by key, with `{name}` placeholders filled. Never copy text into a test. */
export function t(key: Key, params: Record<string, string | number> = {}): string {
  return String(fr[key]).replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`));
}

/** Fake credentials, test only. */
export const USER = "testeur";
export const PASSWORD = "mot-de-passe-de-test-123";

/**
 * One-time character choice (ADR 0003 D5). A fresh game, or a database without `avatar.character`,
 * sends every page to /personnage/choix: pick a character there and land on the dashboard.
 */
export async function chooseCharacter(page: Page, name = "Léna"): Promise<void> {
  await page.getByRole("radio", { name: new RegExp(`^${name}`) }).check({ force: true });
  await page.getByRole("button", { name: new RegExp(`^(${t("choice.submit.new", { name: name })}|${t("choice.submit.upgrade", { name: name })})$`) }).click();
  await expect(page).toHaveURL(/\/$/);
}

export async function login(page: Page): Promise<void> {
  await page.goto("/login");
  await page.getByLabel(t("auth.login.username")).fill(USER);
  await page.getByLabel(t("auth.login.password")).fill(PASSWORD);
  await page.getByRole("button", { name: t("auth.login.submit") }).click();
  await expect(page).not.toHaveURL(/\/login/);
  // Specs that start from a database without a chosen character go through the choice first.
  if (/\/personnage\/choix/.test(page.url())) await chooseCharacter(page);
}

/** Current Gold shown in the top bar. */
export async function readGold(page: Page): Promise<number> {
  const text = (await page.locator(".topbar__gold .num").first().innerText()).replace(/[^\d]/g, "");
  return Number(text);
}

/** Current level shown in the top bar. */
export async function readLevel(page: Page): Promise<number> {
  const text = await page.locator(".topbar__level-text").first().innerText();
  return Number(text.replace(/[^\d]/g, ""));
}

/** Submit the open modal form (create or save button). */
export async function submitDialog(page: Page): Promise<void> {
  await page.getByRole("dialog").getByRole("button", { name: new RegExp(`^(${t("common.create")}|${t("common.save")})$`) }).click();
}
