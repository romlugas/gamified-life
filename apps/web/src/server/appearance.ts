import { DEFAULT_THEME, isTheme, type Theme } from "@/lib/themes";
import { getDb } from "./db";

/** Display settings read on the server so the first paint is right (no theme flash). */
export interface Appearance {
  theme: Theme;
  /** The `reducedMotion` setting (ROM-194). `prefers-reduced-motion` always applies in CSS too. */
  reducedMotion: boolean;
}

export const DEFAULT_APPEARANCE: Appearance = { theme: DEFAULT_THEME, reducedMotion: false };

/** Pure part, tested without a database. Unknown or missing values fall back to the defaults. */
export function parseAppearance(rows: readonly { key: string; value: unknown }[]): Appearance {
  const byKey = new Map(rows.map((row) => [row.key, row.value]));
  const theme = byKey.get("theme");
  return {
    theme: isTheme(theme) ? theme : DEFAULT_APPEARANCE.theme,
    reducedMotion: byKey.get("reducedMotion") === true,
  };
}

/** Never throws: a database problem must not stop the login page from rendering. */
export async function getAppearance(): Promise<Appearance> {
  try {
    const rows = await getDb().setting.findMany({
      where: { key: { in: ["theme", "reducedMotion"] } },
    });
    return parseAppearance(rows);
  } catch {
    return DEFAULT_APPEARANCE;
  }
}
