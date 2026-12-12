import { describe, expect, it } from "vitest";
import {
  APPEARANCES, CHARACTERS, appearanceForTier, avatarSrc, chibiSrc, firstTierOf, toAvatarStyle,
  isCharacter, nextAppearanceRank, sceneSrc, universeForTheme,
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
  it("keeps the four stored ids", () => {
    expect([...CHARACTERS]).toEqual(["lena", "sana", "idris", "mael"]);
  });
  it("recognises the ids", () => {
    expect(isCharacter("idris")).toBe(true);
    expect(isCharacter("bob")).toBe(false);
    expect(isCharacter(null)).toBe(false);
  });
});

describe("nextAppearanceRank", () => {
  const ranks = Array.from({ length: 10 }, (_, i) => ({ tier: i + 1, name: `R${i + 1}`, minLevel: i * 10 + 1 }));
  it("finds the first rank of the next appearance", () => {
    expect(nextAppearanceRank(1, ranks)?.tier).toBe(3);
    expect(nextAppearanceRank(2, ranks)?.tier).toBe(3);
    expect(nextAppearanceRank(5, ranks)?.tier).toBe(7);
    expect(nextAppearanceRank(8, ranks)?.tier).toBe(9);
  });
  it("is null at appearance e or when the rank is missing", () => {
    expect(nextAppearanceRank(9, ranks)).toBeNull();
    expect(nextAppearanceRank(10, ranks)).toBeNull();
    expect(nextAppearanceRank(1, [])).toBeNull();
  });
});

describe("chibi avatars", () => {
  it("keeps the painted and the chibi folders apart, on the same grid", () => {
    expect(avatarSrc("fantasy", "lena", "a")).toBe("/illustrations/avatars/fantasy/lena-a.webp");
    expect(chibiSrc("fantasy", "lena", "a")).toBe("/illustrations/avatars-chibi/fantasy/lena-a.webp");
    expect(chibiSrc("classic", "mael", "e")).toBe("/illustrations/avatars-chibi/classic/mael-e.webp");
  });
  it("reads the style: only chibi is chibi", () => {
    expect(toAvatarStyle("chibi")).toBe("chibi");
    for (const value of ["illustrated", "pixel", undefined, null, 3]) expect(toAvatarStyle(value)).toBe("illustrated");
  });
});
