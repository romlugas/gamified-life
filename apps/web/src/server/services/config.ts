import {
  DEFAULT_CONFIG,
  validateRanks,
  type EngineConfig,
  type RankDef,
} from "@gamified-life/engine";
import type { Db } from "./context";
import { engineOverridesSchema, type EngineOverrides } from "./schemas";

/** Setting that holds the engine overrides (a JSON object, see `engineOverridesSchema`). */
export const ENGINE_OVERRIDES_KEY = "engineOverrides";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeObjects(base: Record<string, unknown>, overrides: Record<string, unknown>) {
  const merged: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) continue;
    const current = merged[key];
    merged[key] =
      isPlainObject(current) && isPlainObject(value) ? mergeObjects(current, value) : value;
  }
  return merged;
}

/** `base` with the overrides laid over it, key by key. Neither argument is modified. */
export function mergeEngineConfig(base: EngineConfig, overrides: EngineOverrides): EngineConfig {
  return mergeObjects(
    base as unknown as Record<string, unknown>,
    overrides,
  ) as unknown as EngineConfig;
}

/** The stored overrides, or `{}` when none are stored or the stored value is not valid. */
export async function loadEngineOverrides(db: Db): Promise<EngineOverrides> {
  const row = await db.setting.findUnique({ where: { key: ENGINE_OVERRIDES_KEY } });
  const parsed = engineOverridesSchema.safeParse(row?.value);
  return parsed.success ? parsed.data : {};
}

/**
 * The engine configuration: the defaults, the player's overrides (settings) and the ranks read
 * from the `Rank` table (the player can rename them, spec §3). A stored value that is not valid
 * (bad thresholds, a hand-edited override) falls back to the default instead of breaking every
 * action.
 */
export async function loadEngineConfig(db: Db): Promise<EngineConfig> {
  const [rows, overrides] = await Promise.all([
    db.rank.findMany({ orderBy: { tier: "asc" } }),
    loadEngineOverrides(db),
  ]);
  const ranks: RankDef[] = rows.map((r) => ({ tier: r.tier, name: r.name, minLevel: r.minLevel }));
  const base: EngineConfig =
    ranks.length === 0 || validateRanks(ranks) !== null
      ? DEFAULT_CONFIG
      : { ...DEFAULT_CONFIG, ranks };
  return mergeEngineConfig(base, overrides);
}
