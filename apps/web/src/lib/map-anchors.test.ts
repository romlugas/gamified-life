import { describe, expect, it } from "vitest";
import { MAP_ANCHORS, labelAlign, placeAreas } from "./map-anchors";

const area = (id: string, sortOrder: number, archived = false) => ({ id, sortOrder, archived });

describe("placeAreas", () => {
  it("gives the anchors in sortOrder, whatever the input order", () => {
    const { placed, others } = placeAreas([area("c", 3), area("a", 1), area("b", 2)]);
    expect(placed.map((p) => p.area.id)).toEqual(["a", "b", "c"]);
    expect(placed.map((p) => p.number)).toEqual([1, 2, 3]);
    expect(placed[0].anchor).toEqual(MAP_ANCHORS[0]);
    expect(others).toEqual([]);
  });

  it("never places archived areas", () => {
    const { placed } = placeAreas([area("a", 1), area("x", 2, true), area("b", 3)]);
    expect(placed.map((p) => p.area.id)).toEqual(["a", "b"]);
    expect(placed[1].anchor).toEqual(MAP_ANCHORS[1]);
  });

  it("lists the 9th area and the following ones under the map", () => {
    const areas = Array.from({ length: 10 }, (_, i) => area(`a${i + 1}`, i + 1));
    const { placed, others } = placeAreas(areas);
    expect(placed).toHaveLength(8);
    expect(others.map((a) => a.id)).toEqual(["a9", "a10"]);
  });

  it("handles an empty map", () => {
    expect(placeAreas([])).toEqual({ placed: [], others: [] });
  });
});

describe("labelAlign", () => {
  it("shifts labels inwards near the edges", () => {
    expect(labelAlign(9)).toBe("start");
    expect(labelAlign(16)).toBe("start");
    expect(labelAlign(90)).toBe("end");
    expect(labelAlign(49)).toBe("center");
  });
});

describe("anchors", () => {
  it("are 8 points inside the map", () => {
    expect(MAP_ANCHORS).toHaveLength(8);
    for (const a of MAP_ANCHORS) {
      expect(a.x).toBeGreaterThan(0);
      expect(a.x).toBeLessThan(100);
      expect(a.y).toBeGreaterThan(0);
      expect(a.y).toBeLessThan(100);
    }
  });
});
