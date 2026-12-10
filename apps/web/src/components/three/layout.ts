/** Geometry rules of docs/design/3d-direction.md section 4, kept pure for tests. */
export const MAX_AREAS_IN_SCENE = 12;

export function crystalScale(level: number): number {
  const safe = Math.max(level, 1);
  return Math.min(Math.max(0.6 + 0.35 * Math.log2(safe), 0.6), 2.4);
}

/** Extra shards at the base: one each at area levels 10, 20 and 30. */
export function shardCount(level: number): number {
  return Math.min(Math.floor(Math.max(level, 0) / 10), 3);
}

export function ringRadius(count: number): number {
  return 3.5 + Math.max(Math.min(count, MAX_AREAS_IN_SCENE) - 5, 0) * 0.4;
}

/** Evenly spaced positions on an ellipse (x wide, z shallow), starting at the back-left. */
export function areaPositions(count: number): [number, number][] {
  const n = Math.min(count, MAX_AREAS_IN_SCENE);
  const radius = ringRadius(n);
  return Array.from({ length: n }, (_, i) => {
    const angle = Math.PI + (i / Math.max(n, 1)) * Math.PI * 2;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * 0.62];
  });
}

/** Stable pseudo-random numbers in [0, 1) from a string, so a crystal keeps its shape. */
export function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
