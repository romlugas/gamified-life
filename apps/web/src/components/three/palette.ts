import { Color } from "three";

/** The `--scene-*` tokens of the active theme (docs/design/tokens.json). The scene hard-codes no colour. */
export const PALETTE_KEYS = [
  "sky-top", "sky-bottom", "fog", "ground", "ground-edge", "crystal-core", "crystal-glow", "gold",
  "flame", "flame-core", "light-key", "light-ambient", "stall-locked", "burst", "avatar-trim",
] as const;
export type PaletteKey = (typeof PALETTE_KEYS)[number];
export type Palette = Record<PaletteKey, Color>;

/** Only used if a token is missing (should not happen): neutral grey, never a themed colour. */
const MISSING = "#808080";

export function readPalette(root: HTMLElement = document.documentElement): Palette {
  const style = getComputedStyle(root);
  const entries = PALETTE_KEYS.map((key) => {
    const value = style.getPropertyValue(`--scene-${key}`).trim() || MISSING;
    return [key, new Color(value)] as const;
  });
  return Object.fromEntries(entries) as Palette;
}

/** Palette of the active theme; reads the CSS variables once per theme switch, not every frame. */
export function watchPalette(onChange: (palette: Palette) => void): () => void {
  const root = document.documentElement;
  onChange(readPalette(root));
  const observer = new MutationObserver(() => onChange(readPalette(root)));
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
