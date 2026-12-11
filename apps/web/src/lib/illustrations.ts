import type { Theme } from "./themes";

/** Illustration paths and character names (ADR 0003 D3, D4, D5). Pure: no DOM, no server. */

export const UNIVERSES = ["classic", "fantasy", "cyberpunk"] as const;
export type Universe = (typeof UNIVERSES)[number];

/** Same ids as the `avatar.character` setting. */
export const CHARACTERS = ["lena", "sana", "idris", "mael"] as const;
export type Character = (typeof CHARACTERS)[number];

export const APPEARANCES = ["a", "b", "c", "d", "e"] as const;
export type Appearance = (typeof APPEARANCES)[number];

export type SceneName = "hub" | "map" | "merchant";

/** Display names (the fixed names of the four characters, not the player's name). */
export const CHARACTER_NAMES: Record<Character, string> = {
  lena: "Léna",
  sana: "Sana",
  idris: "Idris",
  mael: "Maël",
};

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

export function sceneSrc(universe: Universe, scene: SceneName): string {
  return `/illustrations/scenes/${universe}/${scene}.webp`;
}
