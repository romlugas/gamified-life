/** Pure decisions for the dashboard scene (ADR 0001 D7). No DOM access here, so it is unit tested. */
export type SceneMode = "auto" | "on" | "off";
export type ReducedMotionSetting = "auto" | "on" | "off";

export interface SceneEnv {
  webgl: boolean;
  /** The OS asks for reduced motion (`prefers-reduced-motion: reduce`). */
  mediaReducedMotion: boolean;
  /** Phone or tablet: coarse pointer or narrow viewport. */
  mobile: boolean;
}

/** `on` and `off` force the setting, `auto` follows the media query. */
export function resolveReducedMotion(setting: ReducedMotionSetting, mediaReducedMotion: boolean): boolean {
  if (setting === "on") return true;
  if (setting === "off") return false;
  return mediaReducedMotion;
}

/**
 * `off` and a missing WebGL always give the 2D dashboard. In `auto`, reduced motion also gives 2D.
 * In `on`, reduced motion keeps the 3D scene but static (no idle animation, no camera drift).
 */
export function chooseScene(mode: SceneMode, reducedMotion: boolean, env: SceneEnv): "2d" | "3d" {
  if (mode === "off" || !env.webgl) return "2d";
  if (mode === "auto" && reducedMotion) return "2d";
  return "3d";
}

/** Ranks go by pairs (1-2, 3-4, ...) to the five avatar files `avatar-tier-{a..e}.glb`. */
export const AVATAR_TIERS = ["a", "b", "c", "d", "e"] as const;
export type AvatarTierGroup = (typeof AVATAR_TIERS)[number];

export function avatarTierGroup(rankTier: number): AvatarTierGroup {
  const index = Math.min(Math.max(Math.ceil(rankTier / 2), 1), AVATAR_TIERS.length) - 1;
  return AVATAR_TIERS[index]!;
}

export interface RenderBudget {
  /** Device pixel ratio range passed to the canvas. */
  dpr: [number, number];
  /** Frame cap while animating. */
  fps: number;
  shadows: boolean;
}

export function renderBudget(mobile: boolean): RenderBudget {
  return mobile ? { dpr: [1, 1], fps: 30, shadows: false } : { dpr: [1, 1.5], fps: 60, shadows: false };
}
