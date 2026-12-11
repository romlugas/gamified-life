/**
 * Anchors of the Carte des domaines de vie (illustration-direction.md section 6.1). Measured on the
 * three committed `map` scenes (ROM-235): % of the 1536 x 864 image, x from the left, y from the top,
 * the same for the three universes. Pure: no DOM.
 */
export interface MapAnchor {
  x: number;
  y: number;
}

export const MAP_ANCHORS: readonly MapAnchor[] = [
  { x: 16, y: 22 },
  { x: 49, y: 11 },
  { x: 80, y: 24 },
  { x: 9, y: 52 },
  { x: 35, y: 46 },
  { x: 63, y: 45 },
  { x: 90, y: 51 },
  { x: 50, y: 83 },
];

export interface PlacedArea<T> {
  area: T;
  /** 1-based, shown as the number of the dot on a phone and in the list. */
  number: number;
  anchor: MapAnchor;
}

/**
 * Active areas take the anchors in `sortOrder` (archived ones never reach the map). From the 9th
 * area on they are `others`, listed under the map. The input order is not trusted: it is sorted here.
 */
export function placeAreas<T extends { sortOrder: number; archived: boolean }>(areas: readonly T[]): { placed: PlacedArea<T>[]; others: T[] } {
  const active = areas.filter((a) => !a.archived).sort((a, b) => a.sortOrder - b.sortOrder);
  const placed = active.slice(0, MAP_ANCHORS.length).map((area, index) => ({ area, number: index + 1, anchor: MAP_ANCHORS[index] }));
  return { placed, others: active.slice(MAP_ANCHORS.length) };
}

/**
 * Where a pin label sits under its pin so it stays inside the map: near the left edge it grows to
 * the right, near the right edge to the left, otherwise it is centred (anchors 4 and 7 are at 9 % and 90 %).
 */
export function labelAlign(x: number): "start" | "center" | "end" {
  if (x < 20) return "start";
  if (x > 80) return "end";
  return "center";
}
