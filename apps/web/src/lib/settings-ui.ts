/** Pure helpers of the Paramètres screen. */

export interface RankRow {
  tier: number;
  name: string;
  /** Raw text of the "À partir du niveau" field. */
  minLevel: string;
}

/** Errors by `tier`: a bad name, or a level that is not strictly above the previous one. Tier 1 is fixed at 1. */
export function validateRankRows(rows: readonly RankRow[]): Record<number, { name?: "required" | "tooLong"; minLevel?: "invalid" | { above: number } }> {
  const errors: Record<number, { name?: "required" | "tooLong"; minLevel?: "invalid" | { above: number } }> = {};
  let previous = 0;
  for (const row of [...rows].sort((a, b) => a.tier - b.tier)) {
    const entry: { name?: "required" | "tooLong"; minLevel?: "invalid" | { above: number } } = {};
    const name = row.name.trim();
    if (name.length === 0) entry.name = "required";
    else if (name.length > 40) entry.name = "tooLong";
    if (row.tier > 1) {
      const level = /^\d+$/.test(row.minLevel.trim()) ? Number(row.minLevel.trim()) : NaN;
      if (!Number.isSafeInteger(level) || level < 1 || level > 10_000) entry.minLevel = "invalid";
      else if (level <= previous) entry.minLevel = { above: previous };
      if (!entry.minLevel) previous = level;
      else previous = Number.isSafeInteger(level) ? Math.max(previous, level) : previous;
    } else {
      previous = 1;
    }
    if (entry.name || entry.minLevel) errors[row.tier] = entry;
  }
  return errors;
}

/** The rank rows to send: tier 1 always starts at level 1. */
export function rowsToRanks(rows: readonly RankRow[]): { tier: number; name: string; minLevel: number }[] {
  return rows.map((row) => ({
    tier: row.tier,
    name: row.name.trim(),
    minLevel: row.tier === 1 ? 1 : Number(row.minLevel.trim()),
  }));
}
