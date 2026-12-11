import { describe, expect, it } from "vitest";
import {
  APPEARANCES, CHARACTERS, CHARACTER_NAMES, appearanceForTier, avatarSrc, firstTierOf,
  isCharacter, sceneSrc, universeForTheme,
} from "./illustrations";

describe("universeForTheme", () => {
  it("shares the classic images between light and dark", () => {
    expect(universeForTheme("light")).toBe("classic");
    expect(universeForTheme("dark")).toBe("classic");
  });
  it("keeps fantasy and cyberpunk", () => {
    expect(universeForTheme("fantasy")).toBe("fantasy");
    expect(universeForTheme("cyberpunk")).toBe("cyberpunk");
  });
  it("falls back to classic for an unknown value", () => {
    expect(universeForTheme("sepia")).toBe("classic");
  });
});

describe("appearanceForTier", () => {
  it("groups the ten tiers two by two", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(appearanceForTier)).toEqual([
      "a", "a", "b", "b", "c", "c", "d", "d", "e", "e",
    ]);
  });
  it("clamps out-of-range and invalid tiers", () => {
    expect(appearanceForTier(0)).toBe("a");
    expect(appearanceForTier(-3)).toBe("a");
    expect(appearanceForTier(11)).toBe("e");
    expect(appearanceForTier(99)).toBe("e");
    expect(appearanceForTier(Number.NaN)).toBe("a");
  });
  it("round-trips with firstTierOf", () => {
    for (const appearance of APPEARANCES) expect(appearanceForTier(firstTierOf(appearance))).toBe(appearance);
  });
});

describe("paths", () => {
  it("builds the avatar path", () => {
    expect(avatarSrc("classic", "lena", "c")).toBe("/illustrations/avatars/classic/lena-c.webp");
    expect(avatarSrc("cyberpunk", "mael", "e")).toBe("/illustrations/avatars/cyberpunk/mael-e.webp");
  });
  it("builds the scene path", () => {
    expect(sceneSrc("fantasy", "hub")).toBe("/illustrations/scenes/fantasy/hub.webp");
    expect(sceneSrc("classic", "merchant")).toBe("/illustrations/scenes/classic/merchant.webp");
  });
});

describe("characters", () => {
  it("has a display name for each id", () => {
    expect(CHARACTERS.map((id) => CHARACTER_NAMES[id])).toEqual(["Léna", "Sana", "Idris", "Maël"]);
  });
  it("recognises the ids", () => {
    expect(isCharacter("idris")).toBe(true);
    expect(isCharacter("bob")).toBe(false);
    expect(isCharacter(null)).toBe(false);
  });
});
