import { daysBetween } from "./days";
import type { EngineConfig, Result } from "./types";

/** Cost in stat points to go from `level` to `level + 1` (spec §7). */
export function statUpgradeCost(level: number, config: EngineConfig): number {
  const { baseCost, levelsPerStep, maxLevel } = config.statUpgrade;
  if (!Number.isInteger(level) || level < 0 || level >= maxLevel) {
    throw new RangeError(`level must be an integer between 0 and ${maxLevel - 1}, got ${level}`);
  }
  return baseCost + Math.floor(level / levelsPerStep);
}

/** Buy a Marketplace item or claim a Custom Reward (spec §7). */
export function checkPurchase(
  gold: number,
  price: number,
  alreadyClaimed: boolean,
  repeatable: boolean,
): Result {
  if (alreadyClaimed && !repeatable) return { ok: false, error: "ALREADY_CLAIMED" };
  if (gold < price) return { ok: false, error: "INSUFFICIENT_GOLD" };
  return { ok: true };
}

/** Upgrade a stat attribute from `level`; on success returns the cost. */
export function checkStatUpgrade(
  wallet: number,
  level: number,
  config: EngineConfig,
): Result<{ cost: number }> {
  if (level >= config.statUpgrade.maxLevel) return { ok: false, error: "MAX_LEVEL" };
  const cost = statUpgradeCost(level, config);
  if (wallet < cost) return { ok: false, error: "INSUFFICIENT_STAT_POINTS" };
  return { ok: true, cost };
}

/** Execute a habit: archived habits cannot run, a non-repeatable habit runs once per game day. */
export function checkHabitExecution(habit: {
  archived: boolean;
  repeatable: boolean;
  doneToday: boolean;
}): Result {
  if (habit.archived) return { ok: false, error: "ARCHIVED" };
  if (!habit.repeatable && habit.doneToday) return { ok: false, error: "ALREADY_DONE_TODAY" };
  return { ok: true };
}

/** Undo a habit execution: only the current game day can be undone. */
export function checkUndo(executionDay: string, today: string): Result {
  return executionDay === today ? { ok: true } : { ok: false, error: "UNDO_WINDOW_CLOSED" };
}

/** Complete a task, quest or skill: the reward is given once. */
export function checkCompletion(alreadyCompleted: boolean): Result {
  return alreadyCompleted ? { ok: false, error: "ALREADY_COMPLETED" } : { ok: true };
}

/** Claim the daily login: once per game day. */
export function checkLoginClaim(lastLoginDay: string | null, today: string): Result {
  if (lastLoginDay !== null && daysBetween(lastLoginDay, today) <= 0) {
    return { ok: false, error: "ALREADY_CLAIMED_TODAY" };
  }
  return { ok: true };
}
