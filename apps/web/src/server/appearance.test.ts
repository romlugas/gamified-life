import { describe, expect, it } from "vitest";
import { parseAppearance } from "./appearance";

describe("parseAppearance", () => {
  it("defaults to the dark theme and normal motion", () => {
    expect(parseAppearance([])).toEqual({ theme: "dark", reducedMotion: "auto" });
  });

  it("reads the four themes and reducedMotion", () => {
    for (const theme of ["dark", "light", "fantasy", "cyberpunk"]) {
      expect(parseAppearance([{ key: "theme", value: theme }]).theme).toBe(theme);
    }
    expect(parseAppearance([{ key: "reducedMotion", value: "on" }]).reducedMotion).toBe("on");
    expect(parseAppearance([{ key: "reducedMotion", value: "off" }]).reducedMotion).toBe("off");
  });

  it("falls back to auto for an unknown reducedMotion value", () => {
    for (const value of [true, false, "maybe", null]) {
      expect(parseAppearance([{ key: "reducedMotion", value }]).reducedMotion).toBe("auto");
    }
  });

  it("ignores an unknown theme", () => {
    expect(parseAppearance([{ key: "theme", value: "neon" }]).theme).toBe("dark");
  });
});
