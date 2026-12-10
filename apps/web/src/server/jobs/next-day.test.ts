import { gameDay } from "@gamified-life/engine";
import { describe, expect, it } from "vitest";
import { msUntilNextGameDay } from "./next-day";

const HOUR = 3_600_000;

/** The instant the game day changes, found by the function under test. */
function boundary(now: string, tz: string, start: number): Date {
  return new Date(new Date(now).getTime() + msUntilNextGameDay(new Date(now), tz, start));
}

describe("msUntilNextGameDay", () => {
  it("finds midnight in UTC", () => {
    expect(msUntilNextGameDay(new Date("2026-12-09T22:30:00Z"), "UTC", 0)).toBeGreaterThanOrEqual(
      1.5 * HOUR,
    );
    expect(msUntilNextGameDay(new Date("2026-12-09T22:30:00Z"), "UTC", 0)).toBeLessThanOrEqual(
      1.5 * HOUR + 1000,
    );
  });

  it("follows the time zone and DAY_START_HOUR", () => {
    // Paris is UTC+1 in December: local midnight is 23:00 UTC.
    expect(boundary("2026-12-09T20:00:00Z", "Europe/Paris", 0).toISOString().slice(0, 16)).toBe(
      "2026-12-09T23:00",
    );
    // A 04:00 day start: the boundary is 04:00 Paris = 03:00 UTC the next calendar day.
    expect(boundary("2026-12-09T20:00:00Z", "Europe/Paris", 4).toISOString().slice(0, 16)).toBe(
      "2026-12-10T03:00",
    );
    // Before the 04:00 boundary of the same calendar day.
    expect(boundary("2026-12-10T01:00:00Z", "Europe/Paris", 4).toISOString().slice(0, 16)).toBe(
      "2026-12-10T03:00",
    );
  });

  it("handles the 23-hour day of the spring DST change (Paris, 2026-03-29)", () => {
    const start = new Date("2026-03-28T23:30:00Z"); // 00:30 CET on the 29th
    const ms = msUntilNextGameDay(start, "Europe/Paris", 0);
    // Midnight of the 30th is 22:00 UTC (CEST): 22.5 hours, not 23.5.
    expect(ms).toBeGreaterThan(22.4 * HOUR);
    expect(ms).toBeLessThan(22.6 * HOUR);
  });

  it("handles the 25-hour day of the autumn DST change (Paris, 2026-10-25)", () => {
    const start = new Date("2026-10-24T22:30:00Z"); // 00:30 CEST on the 25th
    const ms = msUntilNextGameDay(start, "Europe/Paris", 0);
    // Midnight of the 26th is 23:00 UTC (CET): 24.5 hours.
    expect(ms).toBeGreaterThan(24.4 * HOUR);
    expect(ms).toBeLessThan(24.6 * HOUR);
  });

  it("always lands on the first instant of the next game day", () => {
    for (const [now, tz, start] of [
      ["2026-12-09T10:00:00Z", "UTC", 0],
      ["2026-03-29T00:10:00Z", "Europe/Paris", 4],
      ["2026-10-25T00:10:00Z", "Europe/Paris", 3],
      ["2026-06-01T12:00:00Z", "America/New_York", 6],
      ["2026-07-01T12:00:00Z", "Asia/Kolkata", 0],
    ] as const) {
      const at = boundary(now, tz, start);
      const before = new Date(at.getTime() - 2000);
      expect(gameDay(before, tz, start)).toBe(gameDay(new Date(now), tz, start));
      expect(gameDay(at, tz, start)).not.toBe(gameDay(new Date(now), tz, start));
    }
  });
});
