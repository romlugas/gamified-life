import { yesterday } from "@gamified-life/engine";

/**
 * A cached streak is only alive when its last day is today or yesterday (spec §6). Every read goes
 * through this rule, so a missed rollover never shows a wrong value.
 */
export function effectiveStreak(cached: number, lastDay: string | null, today: string): number {
  if (lastDay === null) return 0;
  return lastDay === today || lastDay === yesterday(today) ? cached : 0;
}
