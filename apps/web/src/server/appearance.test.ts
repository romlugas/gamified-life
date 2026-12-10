import { describe, expect, it } from "vitest";
import { parseAppearance } from "./appearance";

describe("parseAppearance", () => {
  it("defaults to the dark theme and normal motion", () => {
    expect(parseAppearance([])).toEqual({ theme: "dark", reducedMotion: false });
  });

  it("reads the four themes and reducedMotion", () => {
    for (const theme of ["dark", "light", "fantasy", "cyberpunk"]) {
      expect(parseAppearance([{ key: "theme", value: theme }]).theme).toBe(theme);
    }
    expect(parseAppearance([{ key: "reducedMotion", value: true }]).reducedMotion).toBe(true);
  });

  it("ignores an unknown theme", () => {
    expect(parseAppearance([{ key: "theme", value: "neon" }]).theme).toBe("dark");
  });
});
