import { describe, expect, it } from "vitest";
import {
  daysBetween,
  gameDay,
  streakBonusPct,
  streakFromDays,
  yesterday,
  DEFAULT_CONFIG,
} from "./index";

describe("gameDay (spec §1, §11)", () => {
  it("applies dayStartHour: 03:30 Paris is still the previous game day", () => {
    expect(gameDay(new Date("2026-12-09T02:30:00Z"), "Europe/Paris", 4)).toBe("2026-12-08");
  });

  it("switches exactly at the boundary", () => {
    // 04:00 Paris (winter, UTC+1) = 03:00Z.
    expect(gameDay(new Date("2026-12-09T02:59:59Z"), "Europe/Paris", 4)).toBe("2026-12-08");
    expect(gameDay(new Date("2026-12-09T03:00:00Z"), "Europe/Paris", 4)).toBe("2026-12-09");
  });

  it("handles the spring DST change in Paris", () => {
    expect(gameDay(new Date("2026-03-29T01:30:00Z"), "Europe/Paris", 0)).toBe("2026-03-29");
    // Just before and after the change (01:00Z): local midnight is still 2026-03-29.
    expect(gameDay(new Date("2026-03-28T23:00:00Z"), "Europe/Paris", 0)).toBe("2026-03-29");
    expect(gameDay(new Date("2026-03-28T22:59:00Z"), "Europe/Paris", 0)).toBe("2026-03-28");
    expect(gameDay(new Date("2026-03-29T21:59:00Z"), "Europe/Paris", 0)).toBe("2026-03-29");
    expect(gameDay(new Date("2026-03-29T22:00:00Z"), "Europe/Paris", 0)).toBe("2026-03-30");
  });

  it("handles the autumn DST change in Paris", () => {
    // 2026-10-25: 03:00 local goes back to 02:00 (01:00Z).
    expect(gameDay(new Date("2026-10-25T00:30:00Z"), "Europe/Paris", 0)).toBe("2026-10-25");
    expect(gameDay(new Date("2026-10-25T22:59:00Z"), "Europe/Paris", 0)).toBe("2026-10-25");
    expect(gameDay(new Date("2026-10-25T23:00:00Z"), "Europe/Paris", 0)).toBe("2026-10-26");
  });

  it("keeps the boundary at dayStartHour:00 local on DST-change days", () => {
    // 04:30 CEST on the spring change day: after the 04:00 boundary.
    expect(gameDay(new Date("2026-03-29T02:30:00Z"), "Europe/Paris", 4)).toBe("2026-03-29");
    // 03:30 CET on the autumn change day: before the 04:00 boundary.
    expect(gameDay(new Date("2026-10-25T02:30:00Z"), "Europe/Paris", 4)).toBe("2026-10-24");
    // Exactly 04:00 local switches the day on both days.
    expect(gameDay(new Date("2026-03-29T01:59:59Z"), "Europe/Paris", 4)).toBe("2026-03-28");
    expect(gameDay(new Date("2026-03-29T02:00:00Z"), "Europe/Paris", 4)).toBe("2026-03-29");
    expect(gameDay(new Date("2026-10-25T02:59:59Z"), "Europe/Paris", 4)).toBe("2026-10-24");
    expect(gameDay(new Date("2026-10-25T03:00:00Z"), "Europe/Paris", 4)).toBe("2026-10-25");
  });

  it("uses the time zone, not UTC", () => {
    const instant = new Date("2026-12-09T23:30:00Z");
    expect(gameDay(instant, "UTC", 0)).toBe("2026-12-09");
    expect(gameDay(instant, "Europe/Paris", 0)).toBe("2026-12-10");
    expect(gameDay(instant, "America/New_York", 0)).toBe("2026-12-09");
    expect(gameDay(instant, "Pacific/Auckland", 0)).toBe("2026-12-10");
  });

  it("crosses month and year boundaries", () => {
    expect(gameDay(new Date("2027-01-01T00:30:00Z"), "UTC", 1)).toBe("2026-12-31");
    expect(gameDay(new Date("2026-03-01T00:30:00Z"), "UTC", 1)).toBe("2026-02-28");
    expect(gameDay(new Date("2028-03-01T00:30:00Z"), "UTC", 1)).toBe("2028-02-29");
  });

  it("rejects bad input", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    expect(() => gameDay(now, "UTC", -1)).toThrow(RangeError);
    expect(() => gameDay(now, "UTC", 24)).toThrow(RangeError);
    expect(() => gameDay(now, "UTC", 1.5)).toThrow(RangeError);
    expect(() => gameDay(new Date("nope"), "UTC", 0)).toThrow(RangeError);
    expect(() => gameDay(now, "Not/AZone", 0)).toThrow(RangeError);
  });
});

describe("yesterday and daysBetween", () => {
  it("steps back across month, year and leap days", () => {
    expect(yesterday("2026-12-09")).toBe("2026-12-08");
    expect(yesterday("2026-12-01")).toBe("2026-11-30");
    expect(yesterday("2027-01-01")).toBe("2026-12-31");
    expect(yesterday("2028-03-01")).toBe("2028-02-29");
    expect(yesterday("2027-03-01")).toBe("2027-02-28");
  });

  it("is not affected by DST (calendar arithmetic)", () => {
    expect(yesterday("2026-03-30")).toBe("2026-03-29");
    expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
    expect(daysBetween("2026-10-24", "2026-10-26")).toBe(2);
  });

  it("returns signed differences", () => {
    expect(daysBetween("2026-12-09", "2026-12-09")).toBe(0);
    expect(daysBetween("2026-12-01", "2026-12-09")).toBe(8);
    expect(daysBetween("2026-12-09", "2026-12-01")).toBe(-8);
    expect(daysBetween("2025-12-09", "2026-12-09")).toBe(365);
  });

  it("rejects malformed days", () => {
    expect(() => yesterday("2026-12-9")).toThrow(RangeError);
    expect(() => yesterday("2026-02-30")).toThrow(/no such calendar date/);
    expect(() => daysBetween("2026-13-01", "2026-12-01")).toThrow(RangeError);
  });
});

describe("streakFromDays (spec §6, §11)", () => {
  it("counts days ending yesterday", () => {
    expect(streakFromDays(["2026-12-07", "2026-12-08"], "2026-12-09")).toBe(2);
  });

  it("is 0 when the last day is older than yesterday", () => {
    expect(streakFromDays(["2026-12-06", "2026-12-07"], "2026-12-09")).toBe(0);
  });

  it("is 0 without days", () => {
    expect(streakFromDays([], "2026-12-09")).toBe(0);
  });

  it("counts days ending today", () => {
    expect(streakFromDays(["2026-12-07", "2026-12-08", "2026-12-09"], "2026-12-09")).toBe(3);
    expect(streakFromDays(["2026-12-09"], "2026-12-09")).toBe(1);
  });

  it("stops at the first gap", () => {
    expect(
      streakFromDays(["2026-12-01", "2026-12-02", "2026-12-04", "2026-12-05"], "2026-12-05"),
    ).toBe(2);
  });

  it("ignores order and duplicates", () => {
    expect(
      streakFromDays(["2026-12-09", "2026-12-07", "2026-12-08", "2026-12-08"], "2026-12-09"),
    ).toBe(3);
  });

  it("works across a month and year change", () => {
    expect(streakFromDays(["2026-12-30", "2026-12-31", "2027-01-01"], "2027-01-02")).toBe(3);
  });
});

describe("streakBonusPct (spec §6)", () => {
  const { habitStreak, loginStreak } = DEFAULT_CONFIG;

  it.each([
    [1, 100],
    [2, 105],
    [5, 120],
    [11, 150],
    [12, 150],
    [365, 150],
  ])("habit streak %i gives %i %%", (streak, pct) => {
    expect(streakBonusPct(streak, habitStreak)).toBe(pct);
  });

  it.each([
    [1, 100],
    [2, 110],
    [7, 160],
    [11, 200],
    [15, 200],
    [365, 200],
  ])("login streak %i gives %i %%", (streak, pct) => {
    expect(streakBonusPct(streak, loginStreak)).toBe(pct);
  });

  it("rejects a streak below 1", () => {
    expect(() => streakBonusPct(0, habitStreak)).toThrow(RangeError);
    expect(() => streakBonusPct(1.5, habitStreak)).toThrow(RangeError);
  });
});
