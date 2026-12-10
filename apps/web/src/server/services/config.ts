import {
  DEFAULT_CONFIG,
  validateRanks,
  type EngineConfig,
  type RankDef,
} from "@gamified-life/engine";
import type { Db } from "./context";

/**
 * The engine configuration: the defaults, with the ranks read from the `Rank` table (the player
 * can rename them, spec §3). An invalid table (bad thresholds) falls back to the default ranks
 * instead of breaking every action.
 */
export async function loadEngineConfig(db: Db): Promise<EngineConfig> {
  const rows = await db.rank.findMany({ orderBy: { tier: "asc" } });
  const ranks: RankDef[] = rows.map((r) => ({ tier: r.tier, name: r.name, minLevel: r.minLevel }));
  if (ranks.length === 0 || validateRanks(ranks) !== null) return DEFAULT_CONFIG;
  return { ...DEFAULT_CONFIG, ranks };
}
