import { DEFAULT_THEME, isTheme, type Theme } from "@/lib/themes";
import { getDb } from "./db";

/** Display settings read on the server so the first paint is right (no theme flash). */
export type ReducedMotion = "auto" | "on" | "off";

export interface Appearance {
  theme: Theme;
  /** The `reducedMotion` setting: `auto` follows `prefers-reduced-motion`, `on` always reduces, `off` never does. */
  reducedMotion: ReducedMotion;
}

export const DEFAULT_APPEARANCE: Appearance = { theme: DEFAULT_THEME, reducedMotion: "auto" };

/** Pure part, tested without a database. Unknown or missing values fall back to the defaults. */
export function parseAppearance(rows: readonly { key: string; value: unknown }[]): Appearance {
  const byKey = new Map(rows.map((row) => [row.key, row.value]));
  const theme = byKey.get("theme");
  const reducedMotion = byKey.get("reducedMotion");
  return {
    theme: isTheme(theme) ? theme : DEFAULT_APPEARANCE.theme,
    reducedMotion: reducedMotion === "on" || reducedMotion === "off" ? reducedMotion : "auto",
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
