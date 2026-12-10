import { describe, expect, it } from "vitest";
import { areaPositions, crystalScale, ringRadius, seededRandom, shardCount } from "./layout";
import { avatarTierGroup, chooseScene, renderBudget, resolveReducedMotion } from "./scene-mode";

const env = { webgl: true, mediaReducedMotion: false, mobile: false };

describe("chooseScene", () => {
  it("falls back to 2D without WebGL, whatever the mode", () => {
    for (const mode of ["auto", "on", "off"] as const) {
      expect(chooseScene(mode, false, { ...env, webgl: false })).toBe("2d");
    }
  });
  it("honours off", () => expect(chooseScene("off", false, env)).toBe("2d"));
  it("uses 3D in auto and on", () => {
    expect(chooseScene("auto", false, env)).toBe("3d");
    expect(chooseScene("on", false, env)).toBe("3d");
  });
  it("reduced motion gives 2D in auto but keeps 3D when forced on", () => {
    expect(chooseScene("auto", true, env)).toBe("2d");
    expect(chooseScene("on", true, env)).toBe("3d");
  });
});

describe("resolveReducedMotion", () => {
  it("lets the setting win over the media query", () => {
    expect(resolveReducedMotion("on", false)).toBe(true);
    expect(resolveReducedMotion("off", true)).toBe(false);
    expect(resolveReducedMotion("auto", true)).toBe(true);
    expect(resolveReducedMotion("auto", false)).toBe(false);
  });
});

describe("avatarTierGroup", () => {
  it("groups ranks by pairs", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(avatarTierGroup).join("")).toBe("aabbccddee");
  });
  it("clamps out-of-range ranks", () => {
    expect(avatarTierGroup(0)).toBe("a");
    expect(avatarTierGroup(14)).toBe("e");
  });
});

describe("renderBudget", () => {
  it("caps dpr at 1 and fps at 30 on mobile", () => {
    expect(renderBudget(true)).toEqual({ dpr: [1, 1], fps: 30, shadows: false });
    expect(renderBudget(false).dpr).toEqual([1, 1.5]);
  });
});

describe("scene layout", () => {
  it("scales crystals as the design says", () => {
    expect(crystalScale(1)).toBeCloseTo(0.6);
    expect(crystalScale(8)).toBeCloseTo(1.65);
    expect(crystalScale(50)).toBeCloseTo(2.4);
    expect(crystalScale(100000)).toBe(2.4);
  });
  it("adds a shard per ten levels, max three", () => {
    expect([1, 9, 10, 25, 30, 99].map(shardCount)).toEqual([0, 0, 1, 2, 3, 3]);
  });
  it("widens the ring after five areas and caps at twelve", () => {
    expect(ringRadius(5)).toBe(3.5);
    expect(ringRadius(7)).toBeCloseTo(4.3);
    expect(areaPositions(20)).toHaveLength(12);
    expect(areaPositions(0)).toEqual([]);
  });
  it("is stable for a given seed", () => {
    expect(seededRandom("a")()).toBe(seededRandom("a")());
    expect(seededRandom("a")()).not.toBe(seededRandom("b")());
  });
});

describe("area placement (ROM-220)", () => {
  it("never puts an island between the camera and the avatar, for 1 to 12 domains", async () => {
    const { blocksAvatar, cameraPosition } = await import("./layout");
    for (let n = 1; n <= 12; n++) {
      for (const level of [1, 10, 40]) {
        const radius = 0.9 * crystalScale(level) * 1.1;
        areaPositions(n).forEach((p) => expect(blocksAvatar(p, radius, cameraPosition(n))).toBe(false));
      }
    }
  });
  it("keeps every crystal clear of the avatar silhouette from behind, for 1 to 12 domains", async () => {
    const { overlapsAvatarFromBehind } = await import("./layout");
    for (let n = 1; n <= 12; n++) {
      for (const level of [1, 10, 40]) {
        areaPositions(n).forEach((p) => expect(overlapsAvatarFromBehind(p, 0.5 * crystalScale(level))).toBe(false));
      }
    }
  });
  it("detects a crystal straight behind the avatar", async () => {
    const { overlapsAvatarFromBehind } = await import("./layout");
    expect(overlapsAvatarFromBehind([0, -2.17], 0.5)).toBe(true);
  });
  it("detects an island that is in front of the avatar", async () => {
    const { blocksAvatar, cameraPosition } = await import("./layout");
    expect(blocksAvatar([0, 2.2], 1, cameraPosition(4))).toBe(true);
  });
});
