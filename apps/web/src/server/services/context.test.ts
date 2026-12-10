import { afterEach, describe, expect, it, vi } from "vitest";
import { readClockSettings } from "./context";

afterEach(() => vi.restoreAllMocks());

describe("readClockSettings", () => {
  it("defaults to UTC and a midnight day start", () => {
    expect(readClockSettings({})).toEqual({ timeZone: "UTC", dayStartHour: 0 });
  });

  it("reads TZ and DAY_START_HOUR", () => {
    expect(readClockSettings({ TZ: "Europe/Paris", DAY_START_HOUR: "4" })).toEqual({
      timeZone: "Europe/Paris",
      dayStartHour: 4,
    });
  });

  it("falls back, with a warning, on invalid values", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(readClockSettings({ TZ: "Mars/Olympus", DAY_START_HOUR: "25" })).toEqual({
      timeZone: "UTC",
      dayStartHour: 0,
    });
    expect(readClockSettings({ DAY_START_HOUR: "abc" }).dayStartHour).toBe(0);
    expect(warn).toHaveBeenCalled();
  });
});
