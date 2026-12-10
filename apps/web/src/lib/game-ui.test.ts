import { describe, expect, it } from "vitest";
import { dayRelation, groupByGameDay, areaDisplayName, defaultAreaFromFilter, filterableAreas, groupHabitsByArea, selectableAreas, parseAmount, previewHabit, sortHabits } from "./game-ui";

describe("parseAmount", () => {
  it("accepts integers with grouping spaces", () => {
    expect(parseAmount("50", 100000)).toBe(50);
    expect(parseAmount("1 000", 100000)).toBe(1000);
    expect(parseAmount("1\u202f000", 100000)).toBe(1000);
  });
  it("rejects empty, decimals, negatives and too large values", () => {
    for (const text of ["", "1,5", "-3", "abc", "100001"]) expect(parseAmount(text, 100000)).toBeNull();
  });
});

describe("previewHabit", () => {
  it("matches the wireframe: 50 EXP / 5 Gold normal, up to +50 % at streak 11", () => {
    const preview = previewHabit("NORMAL", 50, 5);
    expect(preview.first).toMatchObject({ exp: 50, gold: 5 });
    expect(preview.max).toMatchObject({ exp: 75, gold: 8 });
    expect(preview.maxStreak).toBe(11);
  });
});

describe("groupByGameDay", () => {
  it("groups consecutive items of the same game day and honours the day start hour", () => {
    const items = [
      { createdAt: "2026-12-09T10:00:00Z" },
      { createdAt: "2026-12-09T05:30:00Z" },
      { createdAt: "2026-12-09T02:00:00Z" },
    ];
    expect(groupByGameDay(items, "UTC", 0).map((g) => [g.day, g.items.length])).toEqual([["2026-12-09", 3]]);
    expect(groupByGameDay(items, "UTC", 4).map((g) => [g.day, g.items.length])).toEqual([
      ["2026-12-09", 2],
      ["2026-12-08", 1],
    ]);
  });
  it("labels days", () => {
    expect(dayRelation("2026-12-09", "2026-12-09")).toBe("today");
    expect(dayRelation("2026-12-08", "2026-12-09")).toBe("yesterday");
    expect(dayRelation("2026-12-01", "2026-12-09")).toBe("other");
  });
});

describe("sortHabits", () => {
  it("puts not-done first, then area order", () => {
    const base = { canExecute: true, doneCountToday: 0 };
    const sorted = sortHabits(
      [
        { ...base, name: "b", lifeAreaId: "a2" },
        { ...base, name: "done", lifeAreaId: "a1", doneCountToday: 1 },
        { ...base, name: "a", lifeAreaId: "a1" },
        { ...base, name: "none", lifeAreaId: null },
      ],
      ["a1", "a2"],
    );
    expect(sorted.map((h) => h.name)).toEqual(["a", "b", "none", "done"]);
  });
});

describe("groupHabitsByArea", () => {
  const areas = [
    { id: "a1", archived: false },
    { id: "a2", archived: true },
    { id: "a3", archived: false },
  ];
  it("makes distinct groups: active area, archived area, no area (last, once)", () => {
    const habits = [
      { id: "h1", lifeAreaId: null },
      { id: "h2", lifeAreaId: "a2" },
      { id: "h3", lifeAreaId: "a3" },
      { id: "h4", lifeAreaId: null },
    ];
    const groups = groupHabitsByArea(habits, areas);
    expect(groups.map((g) => g.key)).toEqual(["a3", "a2", "none"]);
    expect(groups[1]?.area?.archived).toBe(true);
    expect(groups[2]?.area).toBeUndefined();
    expect(groups[2]?.items.map((h) => h.id)).toEqual(["h1", "h4"]);
  });
});

describe("archived Life Area helpers", () => {
  const areas = [
    { id: "a", name: "Santé", archived: false },
    { id: "b", name: "Carrière", archived: true },
    { id: "c", name: "Vieux", archived: true },
  ];
  const suffix = (n: string) => `${n} (archivé)`;
  it("labels archived areas with the suffix", () => {
    expect(areaDisplayName(areas[0]!, suffix)).toBe("Santé");
    expect(areaDisplayName(areas[1]!, suffix)).toBe("Carrière (archivé)");
  });
  it("form select: active areas plus the edited item's archived area", () => {
    expect(selectableAreas(areas, null).map((a) => a.id)).toEqual(["a"]);
    expect(selectableAreas(areas, "b").map((a) => a.id)).toEqual(["a", "b"]);
  });
  it("filter select: archived areas only when they still own an item", () => {
    expect(filterableAreas(areas, [{ lifeAreaId: "b" }, { lifeAreaId: null }]).map((a) => a.id)).toEqual(["a", "b"]);
  });
  it("filter never pre-selects an archived or unknown area", () => {
    expect(defaultAreaFromFilter(areas, "a")).toBe("a");
    expect(defaultAreaFromFilter(areas, "b")).toBeNull();
    expect(defaultAreaFromFilter(areas, "none")).toBeNull();
  });
});
