import { yesterday } from "./days";
import type { StreakRule } from "./types";

/**
 * Number of consecutive game days, ending today or yesterday, in `days`
 * (spec §6). `days` are `YYYY-MM-DD` strings; order and duplicates do not matter.
 */
export function streakFromDays(days: readonly string[], today: string): number {
  if (days.length === 0) return 0;
  const set = new Set(days);
  const yesterdayDay = yesterday(today);
  let cursor: string;
  if (set.has(today)) cursor = today;
  else if (set.has(yesterdayDay)) cursor = yesterdayDay;
  else return 0;
  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = yesterday(cursor);
  }
  return count;
}

/** Streak multiplier in percent for a streak that includes the current action's day (`streak >= 1`). */
export function streakBonusPct(streak: number, rule: StreakRule): number {
  if (!Number.isSafeInteger(streak) || streak < 1) {
    throw new RangeError(`streak must be an integer >= 1, got ${streak}`);
  }
  return 100 + rule.stepPct * Math.min(streak - 1, rule.maxSteps);
}
