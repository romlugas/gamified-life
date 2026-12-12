import { validateRanks, type EngineConfig } from "@gamified-life/engine";
import type { Prisma } from "../../generated/prisma/client";
import { DEFAULT_RANKS } from "../seed";
import { ENGINE_OVERRIDES_KEY, loadEngineConfig, loadEngineOverrides } from "./config";
import { inTransaction, type Db, type ServiceContext, type ServiceResult } from "./context";
import { ServiceError, type FieldErrors } from "./errors";
import { ERROR_MESSAGES } from "./messages";
import {
  AVATAR_CHARACTERS,
  AVATAR_STYLES,
  parseInput,
  REDUCED_MOTION_MODES,
  SCENE_MODES,
  THEMES,
  updateRanksSchema,
  updateSettingsSchema,
  type AvatarCharacter,
  type AvatarStyle,
  type EngineOverrides,
  type UpdateRanksInput,
  type UpdateSettingsInput,
} from "./schemas";

/** Setting key written by the daily rollover (spec §6, ADR 0001 D6). */
export const LAST_ROLLOVER_KEY = "lastRolloverDay";

export async function getSetting(db: Db, key: string): Promise<unknown> {
  const row = await db.setting.findUnique({ where: { key } });
  return row?.value ?? null;
}

export async function setSetting(db: Db, key: string, value: Prisma.InputJsonValue): Promise<void> {
  await db.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
}

// ---------------------------------------------------------------- Player settings (ROM-195)

export const THEME_KEY = "theme";
export const SCENE_MODE_KEY = "sceneMode";
export const REDUCED_MOTION_KEY = "reducedMotion";
export const CONFIRM_STAT_UPGRADE_KEY = "confirmStatUpgrade";
/** The avatar the player picked (ADR 0003 D5). Absent = not chosen yet. */
export const AVATAR_CHARACTER_KEY = "avatar.character";
/** `illustrated` (default) or `chibi` (ADR 0004 D1). Absent or unknown = `illustrated`; no seed row. */
export const AVATAR_STYLE_KEY = "avatar.style";

function oneOf<T extends string>(allowed: readonly T[], value: unknown, fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/** `confirmStatUpgrade` (default `true`): ask before spending stat points. */
export async function getConfirmStatUpgrade(db: Db): Promise<boolean> {
  const value = await getSetting(db, CONFIRM_STAT_UPGRADE_KEY);
  return typeof value === "boolean" ? value : true;
}

function toAvatarCharacter(value: unknown): AvatarCharacter | null {
  return typeof value === "string" && (AVATAR_CHARACTERS as readonly string[]).includes(value)
    ? (value as AvatarCharacter)
    : null;
}

/**
 * The chosen avatar character, or `null` when none is chosen yet (or the stored value is not a
 * known id). One single-row read, cheap enough for the `(app)` layout to call on every request.
 */
export async function getAvatarCharacter(db: Db): Promise<AvatarCharacter | null> {
  return toAvatarCharacter(await getSetting(db, AVATAR_CHARACTER_KEY));
}

/** The avatar style, `illustrated` when the key is absent or holds an unknown value. */
export async function getAvatarStyle(db: Db): Promise<AvatarStyle> {
  return oneOf(AVATAR_STYLES, await getSetting(db, AVATAR_STYLE_KEY), "illustrated");
}

export interface RankDto {
  tier: number;
  name: string;
  minLevel: number;
}

export interface SettingsDto {
  theme: (typeof THEMES)[number];
  sceneMode: (typeof SCENE_MODES)[number];
  reducedMotion: (typeof REDUCED_MOTION_MODES)[number];
  confirmStatUpgrade: boolean;
  /** `null` until the player has chosen (or when the stored value is not a known id). */
  avatarCharacter: AvatarCharacter | null;
  avatarStyle: AvatarStyle;
  ranks: RankDto[];
  /** The overrides the player set (a subset of the engine configuration). `{}` = the defaults. */
  engineOverrides: EngineOverrides;
  /** The configuration the engine really uses: the defaults, the overrides and the ranks merged. */
  engine: EngineConfig;
  /** Read-only: they come from the environment (`TZ`, `DAY_START_HOUR`). */
  clock: { timeZone: string; dayStartHour: number };
}

async function readSettings(ctx: ServiceContext, db: Db): Promise<SettingsDto> {
  const [rows, ranks, engineOverrides, engine] = await Promise.all([
    db.setting.findMany({
      where: {
        key: {
          in: [
            THEME_KEY,
            SCENE_MODE_KEY,
            REDUCED_MOTION_KEY,
            CONFIRM_STAT_UPGRADE_KEY,
            AVATAR_CHARACTER_KEY,
            AVATAR_STYLE_KEY,
          ],
        },
      },
    }),
    db.rank.findMany({ orderBy: { tier: "asc" } }),
    loadEngineOverrides(db),
    loadEngineConfig(db),
  ]);
  const values = new Map(rows.map((row) => [row.key, row.value]));
  const confirm = values.get(CONFIRM_STAT_UPGRADE_KEY);
  return {
    theme: oneOf(THEMES, values.get(THEME_KEY), "dark"),
    sceneMode: oneOf(SCENE_MODES, values.get(SCENE_MODE_KEY), "auto"),
    reducedMotion: oneOf(REDUCED_MOTION_MODES, values.get(REDUCED_MOTION_KEY), "auto"),
    confirmStatUpgrade: typeof confirm === "boolean" ? confirm : true,
    avatarCharacter: toAvatarCharacter(values.get(AVATAR_CHARACTER_KEY)),
    avatarStyle: oneOf(AVATAR_STYLES, values.get(AVATAR_STYLE_KEY), "illustrated"),
    ranks: ranks.map((r) => ({ tier: r.tier, name: r.name, minLevel: r.minLevel })),
    engineOverrides,
    engine,
    clock: { timeZone: ctx.timeZone, dayStartHour: ctx.dayStartHour },
  };
}

export function getSettings(ctx: ServiceContext): Promise<SettingsDto> {
  return readSettings(ctx, ctx.db);
}

/**
 * Updates any subset of `theme`, `sceneMode`, `reducedMotion`, `confirmStatUpgrade`,
 * `avatarCharacter` (stored under the `avatar.character` key; a plain setting write that never
 * touches the avatar row, the ledger or the totals), `avatarStyle` (`avatar.style`) and `engineOverrides` (the whole set of overrides: it replaces the previous one, `null` resets it).
 * Overrides change how levels and rewards are computed from now on and from the stored totals:
 * they never rewrite the ledger.
 */
export async function updateSettings(
  ctx: ServiceContext,
  input: UpdateSettingsInput,
): Promise<ServiceResult<SettingsDto>> {
  const { engineOverrides, avatarCharacter, avatarStyle, ...simple } = parseInput(updateSettingsSchema, input);
  return inTransaction(ctx, async (tx) => {
    for (const [key, value] of Object.entries(simple)) {
      if (value !== undefined) await setSetting(tx, key, value);
    }
    if (avatarCharacter !== undefined) await setSetting(tx, AVATAR_CHARACTER_KEY, avatarCharacter);
    if (avatarStyle !== undefined) await setSetting(tx, AVATAR_STYLE_KEY, avatarStyle);
    if (engineOverrides !== undefined) {
      await setSetting(tx, ENGINE_OVERRIDES_KEY, engineOverrides ?? {});
    }
    return { data: await readSettings(ctx, tx), events: [] };
  });
}

function rankErrors(ranks: ReadonlyArray<RankDto>, expectedCount: number): FieldErrors {
  const errors: FieldErrors = {};
  const add = (key: string, message: string) => (errors[key] ??= []).push(message);
  const sorted = [...ranks].sort((a, b) => a.tier - b.tier);
  if (sorted.length !== expectedCount || sorted.some((rank, index) => rank.tier !== index + 1)) {
    add("ranks", `Il faut exactement ${expectedCount} rangs, numérotés de 1 à ${expectedCount}.`);
    return errors;
  }
  for (const [index, rank] of sorted.entries()) {
    const previous = sorted[index - 1];
    if (index === 0 && rank.minLevel !== 1) {
      add("ranks.1.minLevel", "Le rang 1 commence au niveau 1.");
    } else if (previous && rank.minLevel <= previous.minLevel) {
      add(`ranks.${rank.tier}.minLevel`, `Doit être supérieur à ${previous.minLevel}.`);
    }
  }
  return errors;
}

/**
 * Renames the ranks and moves their thresholds (spec §3). The list must hold every tier (1 to 10)
 * exactly once; tier 1 starts at level 1 and the thresholds strictly increase. A bad list is
 * refused as a whole, with one message per offending row (`ranks.<tier>.minLevel`).
 */
export async function updateRanks(
  ctx: ServiceContext,
  input: UpdateRanksInput,
): Promise<ServiceResult<SettingsDto>> {
  const ranks = parseInput(updateRanksSchema, input);
  const errors = rankErrors(ranks, DEFAULT_RANKS.length);
  const engineMessage = Object.keys(errors).length === 0 ? validateRanks(ranks) : null;
  if (Object.keys(errors).length > 0 || engineMessage !== null) {
    throw new ServiceError("VALIDATION", ERROR_MESSAGES.VALIDATION, {
      ...errors,
      ...(engineMessage ? { ranks: [engineMessage] } : {}),
    });
  }
  return inTransaction(ctx, async (tx) => {
    for (const rank of ranks) {
      await tx.rank.upsert({
        where: { tier: rank.tier },
        create: rank,
        update: { name: rank.name, minLevel: rank.minLevel },
      });
    }
    return { data: await readSettings(ctx, tx), events: [] };
  });
}

/** Puts the default names and thresholds back (the "Réinitialiser" button). */
export function resetRanks(ctx: ServiceContext): Promise<ServiceResult<SettingsDto>> {
  return updateRanks(ctx, [...DEFAULT_RANKS]);
}
