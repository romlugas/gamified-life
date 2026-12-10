/** The four themes (design-system.md, tokens.json). Same keys in each. */
export const THEMES = ["dark", "light", "fantasy", "cyberpunk"] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = "dark";

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}
