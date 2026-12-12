import type { Theme } from "./themes";

/** Illustration paths and character names (ADR 0003 D3, D4, D5). Pure: no DOM, no server. */

export const UNIVERSES = ["classic", "fantasy", "cyberpunk"] as const;
export type Universe = (typeof UNIVERSES)[number];

/** Same ids as the `avatar.character` setting. */
export const CHARACTERS = ["lena", "sana", "idris", "mael"] as const;
export type Character = (typeof CHARACTERS)[number];

export const APPEARANCES = ["a", "b", "c", "d", "e"] as const;
export type Appearance = (typeof APPEARANCES)[number];

/** Same values as the `avatar.style` setting (ADR 0004 D1). Unknown = `illustrated`. */
export const AVATAR_STYLES = ["illustrated", "chibi"] as const;
export type AvatarStyle = (typeof AVATAR_STYLES)[number];
export const DEFAULT_AVATAR_STYLE: AvatarStyle = "illustrated";

export function toAvatarStyle(value: unknown): AvatarStyle {
  return value === "chibi" ? "chibi" : DEFAULT_AVATAR_STYLE;
}

export type SceneName = "hub" | "map" | "merchant";

export function isCharacter(value: unknown): value is Character {
  return typeof value === "string" && (CHARACTERS as readonly string[]).includes(value);
}

/** `light` and `dark` share the classic images; `fantasy` and `cyberpunk` have their own. */
export function universeForTheme(theme: Theme | string): Universe {
  return theme === "fantasy" || theme === "cyberpunk" ? theme : "classic";
}

/**
 * Appearance of a rank tier: `a` = tiers 1-2, `b` = 3-4 ... `e` = 9-10. It uses the tier number,
 * never the rank name (the player can rename ranks). Out-of-range or invalid tiers are clamped.
 */
export function appearanceForTier(tier: number): Appearance {
  const group = Number.isFinite(tier) ? Math.ceil(tier / 2) : 1;
  return APPEARANCES[Math.min(Math.max(group, 1), APPEARANCES.length) - 1];
}

/** The first tier shown with an appearance (`a` -> 1, `b` -> 3 ...). */
export function firstTierOf(appearance: Appearance): number {
  return APPEARANCES.indexOf(appearance) * 2 + 1;
}

export function avatarSrc(universe: Universe, character: Character, appearance: Appearance): string {
  return `/illustrations/avatars/${universe}/${character}-${appearance}.webp`;
}

/** Chibi sprite, 64 x 96, same universe / character / appearance grid as the painted avatars (ADR 0004 D4). */
export function chibiSrc(universe: Universe, character: Character, appearance: Appearance): string {
  return `/illustrations/avatars-chibi/${universe}/${character}-${appearance}.webp`;
}

/**
 * Round thumbnails (top bar, portraits) crop the head of a chibi sprite with an integer scale
 * (ADR 0004 D9). One head centre for the 60 sprites (they share one grid), in sprite pixels: PROVISIONAL until the Illustrator
 * gives the final box (novices ticket); update here only.
 */
export const CHIBI_HEAD_CROP = { centerX: 32, centerY: 28 } as const;

export function sceneSrc(universe: Universe, scene: SceneName): string {
  return `/illustrations/scenes/${universe}/${scene}.webp`;
}

/**
 * The first rank of the next appearance ("Prochaine apparence : Champion, niveau 40"), taken from the
 * Rank table: tier `2 * appearanceIndex + 1` above the current one. Null at appearance `e`
 * or when the table has no such tier.
 */
export function nextAppearanceRank<R extends { tier: number }>(tier: number, ranks: readonly R[]): R | null {
  const index = APPEARANCES.indexOf(appearanceForTier(tier));
  if (index >= APPEARANCES.length - 1) return null;
  return ranks.find((rank) => rank.tier === 2 * (index + 1) + 1) ?? null;
}
