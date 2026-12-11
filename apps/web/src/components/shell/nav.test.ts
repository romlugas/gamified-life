import { describe, expect, it } from "vitest";
import { NAV_ITEMS, currentItem, isActive } from "./nav";

describe("navigation", () => {
  it("covers every MVP screen once", () => {
    expect(NAV_ITEMS.map((item) => item.href)).toEqual([
      "/", "/personnage", "/areas", "/habits", "/tasks", "/quests", "/skills",
      "/marketplace", "/rewards", "/stats", "/history", "/notifications", "/settings",
    ]);
  });

  it("has four mobile slots (the fifth is the Plus sheet)", () => {
    expect(NAV_ITEMS.filter((item) => item.mobileSlot)).toHaveLength(4);
  });

  it("matches the active page, with / only for the dashboard", () => {
    expect(isActive("/", "/")).toBe(true);
    expect(isActive("/habits", "/")).toBe(false);
    expect(isActive("/habits/42", "/habits")).toBe(true);
    expect(isActive("/habitsx", "/habits")).toBe(false);
    expect(currentItem("/quests")?.href).toBe("/quests");
  });
});
