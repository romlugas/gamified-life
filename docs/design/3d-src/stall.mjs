// Marketplace stall: one static node tree with optional state nodes.
// Original low-poly design for Gamified Life (docs/design/3d-direction.md §6).
import { Model, T, RX, RZ, chain, xf, deg, cylinder, box, torus, prism, sheet } from './lib.mjs';

// Default colours (dark theme). The app recolours `awning`, `awning-stripe` and greys out
// every material with `scene.stall-locked` for the locked state.
export const STALL_COLORS = {
  wood: '#8A5A3C',
  'wood-dark': '#5E3D28',
  'wood-light': '#B07A4F',
  awning: '#8B7CF6', // theme accent (Market items) or scene.gold (Custom Rewards)
  'awning-stripe': '#F3F0FF',
  metal: '#9AA3B5',
  shutter: '#6B7184',
  check: '#4ADE80',
};

const W = 1.5; // counter width
const FRONT_Z = 0.42; // front plane of the counter
const AWNING_FRONT = [1.78, 0.6]; // y, z of the awning's front edge
const AWNING_BACK = [2.08, -0.5];
const STRIPES = 6;

export const STALL_NODES = [
  { name: 'stall', parent: null, pos: [0, 0, 0] },
  { name: 'frame', parent: 'stall', pos: [0, 0, 0] },
  { name: 'awning-flat', parent: 'stall', pos: [0, 1.9, 0] },
  { name: 'awning-round', parent: 'stall', pos: [0, 1.9, 0] },
  { name: 'sign', parent: 'stall', pos: [0, 2.28, 0.62] },
  { name: 'item-anchor', parent: 'stall', pos: [0, 1.3, 0.12] },
  { name: 'label-anchor', parent: 'stall', pos: [0, 0.55, 0.6] },
  { name: 'lock', parent: 'stall', pos: [0, 0.72, FRONT_Z + 0.03] },
  { name: 'shutter', parent: 'stall', pos: [0, AWNING_FRONT[0] - 0.04, FRONT_Z + 0.02] },
];

function frame(m) {
  // posts: front ones reach the awning front edge, back ones the back edge
  for (const x of [-0.75, 0.75]) {
    m.add(xf(T(x, 0, 0.45), cylinder(0.04, 0.035, AWNING_FRONT[0], 6)), 'wood-dark', null, 'frame');
    m.add(xf(T(x, 0, -0.42), cylinder(0.04, 0.035, AWNING_BACK[0] - 0.04, 6)), 'wood-dark', null, 'frame');
  }
  // counter body, top, plinth and front planks
  m.add(xf(T(0, 0.46, 0.12), box(W, 0.84, 0.56)), 'wood', null, 'frame');
  m.add(xf(T(0, 0.91, 0.14), box(W + 0.1, 0.06, 0.64)), 'wood-light', null, 'frame');
  m.add(xf(T(0, 0.04, 0.12), box(W + 0.06, 0.08, 0.6)), 'wood-dark', null, 'frame');
  for (const y of [0.3, 0.62]) m.add(xf(T(0, y, FRONT_Z), box(W - 0.04, 0.035, 0.03)), 'wood-dark', null, 'frame');
  // back wall with a shelf
  m.add(xf(T(0, 1.45, -0.42), box(W, 1.1, 0.04)), 'wood-dark', null, 'frame');
  m.add(xf(T(0, 1.32, -0.33), box(W - 0.1, 0.035, 0.16)), 'wood-light', null, 'frame');
  // two jars and a crate as set dressing (kept off the item plate area)
  for (const x of [-0.5, 0.52]) m.add(xf(T(x, 1.34, -0.33), cylinder(0.05, 0.045, 0.12, 6)), 'metal', null, 'frame');
  m.add(xf(T(-0.98, 0.16, 0.3), box(0.3, 0.32, 0.3)), 'wood-light', null, 'frame');
  m.add(xf(T(-0.98, 0.16, 0.3), box(0.32, 0.06, 0.32)), 'wood-dark', null, 'frame');
}

// Sloped, striped canopy with a scalloped valance (Market items).
function awningFlat(m) {
  const [yf, zf] = AWNING_FRONT, [yb, zb] = AWNING_BACK; const w = 1.76;
  for (let s = 0; s < STRIPES; s++) {
    const x0 = -w / 2 + (s * w) / STRIPES, x1 = x0 + w / STRIPES;
    const grid = [0, 0.5, 1].map((f) => [x0, x1].map((x) => [x, yb + (yf - yb) * f + 0.03 * Math.sin(f * Math.PI), zb + (zf - zb) * f]));
    const mat = s % 2 ? 'awning-stripe' : 'awning';
    m.add(sheet(grid, 0.03), mat, null, 'awning-flat');
    // valance scallop under the front edge
    m.add(xf(T((x0 + x1) / 2, yf - 0.005, zf + 0.005), prism([[-(x1 - x0) / 2, 0], [0, -0.13], [(x1 - x0) / 2, 0]], 0.02)), mat, null, 'awning-flat');
  }
}

// Rounded barrel canopy (Custom Rewards): half cylinder along X.
function awningRound(m) {
  const w = 1.76, R = 0.6, yc = 1.78, seg = 6;
  for (let s = 0; s < STRIPES; s++) {
    const x0 = -w / 2 + (s * w) / STRIPES, x1 = x0 + w / STRIPES;
    const grid = Array.from({ length: seg + 1 }, (_, i) => { const a = (i / seg) * Math.PI; return [x0, x1].map((x) => [x, yc + Math.sin(a) * R * 0.55, Math.cos(a) * R]); });
    m.add(sheet(grid, 0.03), s % 2 ? 'awning-stripe' : 'awning', null, 'awning-round');
  }
}

function sign(m) { // blank board: the text is an HTML overlay
  const [, y, z] = STALL_NODES.find((n) => n.name === 'sign').pos;
  m.add(xf(T(0, y, z), box(0.8, 0.24, 0.04)), 'wood-light', null, 'sign');
  m.add(xf(T(0, y, z - 0.005), box(0.86, 0.3, 0.03)), 'wood-dark', null, 'sign');
  for (const x of [-0.32, 0.32]) m.add(xf(T(x, AWNING_FRONT[0] - 0.02, z - 0.01), cylinder(0.018, 0.018, y - AWNING_FRONT[0] - 0.1, 5)), 'wood-dark', null, 'sign'); // posts on the awning edge
}

function lock(m) { // padlock hanging on the counter front
  const [, y, z] = STALL_NODES.find((n) => n.name === 'lock').pos;
  m.add(xf(T(0, y - 0.05, z), box(0.13, 0.11, 0.05)), 'metal', null, 'lock');
  m.add(xf(chain(T(0, y + 0.004, z), RX(deg(90))), torus(0.045, 0.013, 6, 4, { arc: Math.PI })), 'metal', null, 'lock');
  m.add(xf(T(0, y - 0.055, z + 0.026), box(0.022, 0.04, 0.008)), 'wood-dark', null, 'lock'); // keyhole
}

function shutter(m) { // closes the front opening; origin at its top so it can scale down from the roll
  const top = STALL_NODES.find((n) => n.name === 'shutter').pos; const h = top[1] - 0.95;
  m.add(xf(T(0, top[1] - h / 2, top[2]), box(W, h, 0.025)), 'shutter', null, 'shutter');
  for (let i = 1; i < 6; i++) m.add(xf(T(0, top[1] - (i * h) / 6, top[2] + 0.016), box(W - 0.02, 0.018, 0.012)), 'wood-dark', null, 'shutter');
  m.add(xf(chain(T(-(W + 0.04) / 2, top[1] + 0.02, top[2]), RZ(deg(-90))), cylinder(0.05, 0.05, W + 0.04, 6)), 'shutter', null, 'shutter'); // roll
  // check badge
  const c = [0, top[1] - h / 2, top[2] + 0.03];
  m.add(xf(chain(T(...c), RX(deg(90))), cylinder(0.12, 0.12, 0.02, 10)), 'wood-light', null, 'shutter');
  m.add(xf(chain(T(c[0] - 0.035, c[1] - 0.025, c[2] + 0.02), RZ(deg(45))), box(0.025, 0.075, 0.015)), 'check', null, 'shutter');
  m.add(xf(chain(T(c[0] + 0.03, c[1] + 0.005, c[2] + 0.02), RZ(deg(-36))), box(0.025, 0.15, 0.015)), 'check', null, 'shutter');
}

export function buildStall() {
  const m = new Model();
  for (const [k, v] of Object.entries(STALL_COLORS)) m.material(k, v, k === 'metal' ? { roughness: 0.45, metallic: 0.6 } : {});
  m.nodes = STALL_NODES;
  frame(m); awningFlat(m); awningRound(m); sign(m); lock(m); shutter(m);
  // shutter-close: the shutter unrolls from the top (scale Y 0.02 -> 1) in 0.6 s
  m.clips = [{ name: 'shutter-close', tracks: [{ node: 'shutter', path: 'scale', times: [0, 0.6], values: [[1, 0.02, 1], [1, 1, 1]] }] }];
  return m;
}
