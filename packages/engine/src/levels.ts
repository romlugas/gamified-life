import { roundHalfUp } from "./math";
import type { Curve, LevelInfo, RankDef } from "./types";

function assertLevel(level: number): void {
  if (!Number.isSafeInteger(level) || level < 1) {
    throw new RangeError(`level must be an integer >= 1, got ${level}`);
  }
}

/** EXP needed to go from `level` to `level + 1` (spec §2). */
export function expToNext(level: number, curve: Curve): number {
  assertLevel(level);
  return roundHalfUp(curve.base * level ** curve.exponent);
}

/** Total EXP needed to reach `level`. `cumulativeExp(1) = 0`. */
export function cumulativeExp(level: number, curve: Curve): number {
  assertLevel(level);
  let total = 0;
  for (let k = 1; k < level; k++) total += expToNext(k, curve);
  return total;
}

/** Level, progress and EXP boundaries for a total EXP. A negative EXP gives level 1. */
export function levelFromExp(exp: number, curve: Curve): LevelInfo {
  if (!Number.isFinite(exp)) throw new RangeError(`exp must be a finite number, got ${exp}`);
  const total = Math.max(exp, 0);
  let level = 1;
  let floor = 0;
  let step = expToNext(1, curve);
  while (floor + step <= total) {
    floor += step;
    level += 1;
    step = expToNext(level, curve);
  }
  const expIntoLevel = total - floor;
  return { level, expIntoLevel, expForNext: step, progress: expIntoLevel / step };
}

/** Rank tier for a level: the highest tier whose `minLevel <= level` (spec §3). */
export function rankForLevel(level: number, ranks: readonly RankDef[]): RankDef {
  assertLevel(level);
  let best: RankDef | undefined;
  let lowest: RankDef | undefined;
  for (const rank of ranks) {
    if (!lowest || rank.tier < lowest.tier) lowest = rank;
    if (rank.minLevel <= level && (!best || rank.tier > best.tier)) best = rank;
  }
  const found = best ?? lowest;
  if (!found) throw new RangeError("ranks must not be empty");
  return found;
}

/**
 * Check the rank table rules (spec §3): tiers 1..n in order, tier 1 starts at
 * level 1, thresholds strictly increasing. Returns an error message or `null`.
 */
export function validateRanks(ranks: readonly RankDef[]): string | null {
  if (ranks.length === 0) return "ranks must not be empty";
  const sorted = [...ranks].sort((a, b) => a.tier - b.tier);
  for (const [i, rank] of sorted.entries()) {
    if (rank.tier !== i + 1) return `ranks must have tiers 1 to ${sorted.length} without gaps`;
    if (!Number.isInteger(rank.minLevel)) return `tier ${rank.tier}: minLevel must be an integer`;
    if (i === 0 && rank.minLevel !== 1) return "tier 1 must start at level 1";
    const previous = sorted[i - 1];
    if (previous && rank.minLevel <= previous.minLevel) {
      return `tier ${rank.tier}: minLevel must be greater than tier ${previous.tier}`;
    }
  }
  return null;
}
