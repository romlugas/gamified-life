import { canAfford } from "@/lib/shop-ui";

/** Pure rules of the 3D Marketplace street (docs/design/3d-direction.md section 6), unit tested. */
export const MAX_STALLS = 16;
export const STALL_SPACING = 2.6;

export type StallState = "available" | "locked" | "purchased";

/** Non-repeatable item already bought: shutter. Else affordable or locked by price. */
export function stallState(item: { available: boolean }, gold: number, price: number): StallState {
  if (!item.available) return "purchased";
  return canAfford(gold, price) ? "available" : "locked";
}

/** Cheapest first; ties keep the server order. The scene shows at most `MAX_STALLS`. */
export function sortStalls<T extends { price: number }>(items: readonly T[]): T[] {
  return items.map((item, i) => ({ item, i })).sort((a, b) => a.item.price - b.item.price || a.i - b.i).map((x) => x.item).slice(0, MAX_STALLS);
}

/** Stalls on a gentle arc: x along the street, z sags a little at the ends, yaw turns them towards the middle. */
export function stallPositions(count: number): { x: number; z: number; yaw: number }[] {
  const mid = (count - 1) / 2;
  return Array.from({ length: count }, (_, i) => {
    const x = (i - mid) * STALL_SPACING;
    return { x, z: -0.012 * x * x, yaw: -0.02 * x };
  });
}

/** How far the camera may slide along the street (world x). Zero when everything fits. */
export function panLimit(count: number, viewHalfWidth: number): number {
  const half = ((count - 1) / 2) * STALL_SPACING + STALL_SPACING / 2;
  return Math.max(0, half - viewHalfWidth);
}

export function clampPan(x: number, limit: number): number {
  return Math.min(Math.max(x, -limit), limit);
}

/** A pointer that moved less than this many pixels between down and up is a click, not a drag. */
export const CLICK_SLOP_PX = 6;
