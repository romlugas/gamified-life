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

/** Idle camera drift of the rig, in radians (Scene3D rotates the rig by up to this much each way). */
export const RIG_DRIFT = 0.14;

/** Half-width of the avatar and of its centre island (the island has radius 2.2). */
export const AVATAR_CLEARANCE = 0.9;

/**
 * Positions on the back arc of an ellipse (x wide, z shallow). The front of the ring, between the
 * camera and the avatar, is never used, so no crystal can hide the avatar (ROM-220).
 */
export function areaPositions(count: number): [number, number][] {
  const n = Math.min(count, MAX_AREAS_IN_SCENE);
  const radius = ringRadius(n);
  const from = Math.PI;
  const span = Math.PI;
  return Array.from({ length: n }, (_, i) => {
    const angle = n === 1 ? Math.PI * 1.5 : from + (i / (n - 1)) * span;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * 0.62];
  });
}

/** Camera position; it backs off a little when there are many domains so the whole arc stays framed. */
export function cameraPosition(count: number): [number, number, number] {
  const extra = Math.max(Math.min(count, MAX_AREAS_IN_SCENE) - 4, 0);
  return [0, 4.2 + extra * 0.12, 9 + extra * 0.6];
}

/**
 * True when an island (or its crystal) stands in the corridor between the camera and the avatar,
 * for any idle drift of the rig. `radius` is the island radius.
 */
export function blocksAvatar(position: [number, number], radius: number, camera: [number, number, number]): boolean {
  for (const drift of [-RIG_DRIFT, 0, RIG_DRIFT]) {
    const c = Math.cos(drift);
    const s = Math.sin(drift);
    const x = position[0] * c + position[1] * s;
    const z = -position[0] * s + position[1] * c;
    // Ground-plane distance from the island centre to the camera-avatar line (the avatar is at the origin).
    if (z <= 0 || z >= camera[2]) continue;
    const lineX = (camera[0] * z) / camera[2];
    if (Math.abs(x - lineX) < radius + AVATAR_CLEARANCE) return true;
  }
  return false;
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
