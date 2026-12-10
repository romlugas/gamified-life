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

export async function login(page: Page): Promise<void> {
  await page.goto("/login");
  await page.getByLabel(t("auth.login.username")).fill(USER);
  await page.getByLabel(t("auth.login.password")).fill(PASSWORD);
  await page.getByRole("button", { name: t("auth.login.submit") }).click();
  await expect(page).not.toHaveURL(/\/login/);
}
