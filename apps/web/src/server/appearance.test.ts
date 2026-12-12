import { describe, expect, it } from "vitest";
import { parseAppearance } from "./appearance";

describe("parseAppearance", () => {
  it("defaults to the dark theme and normal motion", () => {
    expect(parseAppearance([])).toEqual({ theme: "dark", reducedMotion: "auto", avatarStyle: "illustrated" });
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

  it("reads avatar.style, and anything but chibi is illustrated", () => {
    expect(parseAppearance([{ key: "avatar.style", value: "chibi" }]).avatarStyle).toBe("chibi");
    for (const value of ["illustrated", "pixel", 1, null, true]) {
      expect(parseAppearance([{ key: "avatar.style", value }]).avatarStyle).toBe("illustrated");
    }
  });

  it("ignores an unknown theme", () => {
    expect(parseAppearance([{ key: "theme", value: "neon" }]).theme).toBe("dark");
  });
});
