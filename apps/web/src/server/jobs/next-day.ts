import { gameDay } from "@gamified-life/engine";

const SECOND_MS = 1000;
const HOUR_MS = 3_600_000;

/**
 * Milliseconds from `now` until the game day changes (the next `dayStartHour:00` local time in
 * `timeZone`). It searches for the first instant whose game day differs, so it needs no manual
 * DST arithmetic: the boundary is always found by the same `gameDay()` the services use. The
 * answer is accurate to one second. A day is at most 25 hours long, the search covers 26.
 */
export function msUntilNextGameDay(now: Date, timeZone: string, dayStartHour: number): number {
  const current = gameDay(now, timeZone, dayStartHour);
  let low = 0; // game day is still `current`
  let high = 26 * HOUR_MS;
  if (gameDay(new Date(now.getTime() + high), timeZone, dayStartHour) === current) return HOUR_MS;
  while (high - low > SECOND_MS) {
    const middle = Math.floor((low + high) / 2);
    if (gameDay(new Date(now.getTime() + middle), timeZone, dayStartHour) === current) low = middle;
    else high = middle;
  }
  return high;
}
