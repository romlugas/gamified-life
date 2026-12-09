// Avatar: one shared skeleton, five tier groups (A-E), three animation clips.
// Original low-poly design for Gamified Life (docs/design/3d-direction.md §3).
import {
  Model, T, S, RX, RY, RZ, chain, xf, deg, cylinder, box, sphere, torus, prism, sheet, between, quatFromEuler, sub,
} from './lib.mjs';

// Default colours: used by viewers and previews; the app recolours primary/secondary/trim/skin at runtime.
export const AVATAR_COLORS = {
  primary: '#4F6BD8', // Avatar.primaryColor
  secondary: '#8A5A3C', // Avatar.secondaryColor
  trim: '#8B7CF6', // scene.avatar-trim (dark theme)
  skin: '#C99A74',
  metal: '#9AA3B5',
  wood: '#7A5534',
  cloth: '#3A3F4F',
  glow: '#FFE29A', // emissive: lantern, rune ring, motes, gems (scene.flame-core / crystal-glow)
};

export const TIERS = {
  a: { ranks: '1-2', label: 'Novice / Apprenti' },
  b: { ranks: '3-4', label: 'Aventurier / Explorateur' },
  c: { ranks: '5-6', label: 'Vétéran / Élite' },
  d: { ranks: '7-8', label: 'Champion / Maître' },
  e: { ranks: '9-10', label: 'Grand maître / Légende' },
};

// ---- skeleton (world positions in the bind pose; 1 unit = 1 m; feet on y = 0; facing +Z) ----
const J = {
  root: [0, 0, 0], hips: [0, 0.62, 0], spine: [0, 0.76, 0], chest: [0, 0.92, 0], neck: [0, 1.1, 0], head: [0, 1.17, 0],
  'upperarm.L': [0.2, 1.06, 0], 'forearm.L': [0.25, 0.86, 0], 'hand.L': [0.28, 0.67, 0.01],
  'upperarm.R': [-0.2, 1.06, 0], 'forearm.R': [-0.25, 0.86, 0], 'hand.R': [-0.28, 0.67, 0.01],
  'thigh.L': [0.085, 0.6, 0], 'shin.L': [0.09, 0.33, 0], 'foot.L': [0.09, 0.07, 0],
  'thigh.R': [-0.085, 0.6, 0], 'shin.R': [-0.09, 0.33, 0], 'foot.R': [-0.09, 0.07, 0],
  'cape.1': [0, 1.07, -0.14], 'cape.2': [0, 0.62, -0.2],
  'fx.ring': [0, 0.66, 0], 'fx.orbit': [0, 0.95, 0],
};
const PARENT = {
  root: null, hips: 'root', spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck',
  'upperarm.L': 'chest', 'forearm.L': 'upperarm.L', 'hand.L': 'forearm.L',
  'upperarm.R': 'chest', 'forearm.R': 'upperarm.R', 'hand.R': 'forearm.R',
  'thigh.L': 'hips', 'shin.L': 'thigh.L', 'foot.L': 'shin.L',
  'thigh.R': 'hips', 'shin.R': 'thigh.R', 'foot.R': 'shin.R',
  'cape.1': 'chest', 'cape.2': 'cape.1', 'fx.ring': 'hips', 'fx.orbit': 'root',
};
export const JOINT_NAMES = Object.keys(J);
const HEAD_C = [0, 1.36, 0.01];
const capeJoint = (p) => (p[1] > 0.84 ? 'cape.1' : 'cape.2');
const torsoJoint = (p) => (p[1] > 0.86 ? 'chest' : 'spine');
const mirror = (p) => [-p[0], p[1], p[2]];

function base(m, { eyes = true, sleeves = 'primary' } = {}) {
  // head + neck
  m.add(xf(chain(T(...HEAD_C), S(1, 1.05, 1)), sphere(0.2, 10, 7)), 'skin', 'head');
  m.add(xf(T(0, 1.07, 0), cylinder(0.055, 0.05, 0.14, 6)), 'skin', 'head');
  if (eyes) for (const s of [1, -1]) m.add(xf(T(0.07 * s, 1.37, 0.205), box(0.035, 0.05, 0.03)), 'cloth', 'head');
  // torso (tunic) and skirt
  m.add(xf(chain(T(0, 0.66, 0), S(1, 1, 0.72)), cylinder(0.15, 0.19, 0.45, 8, { phase: Math.PI / 8 })), 'primary', torsoJoint);
  m.add(xf(chain(T(0, 0.44, 0), S(1, 1, 0.8)), cylinder(0.215, 0.155, 0.26, 8, { phase: Math.PI / 8 })), 'primary', 'hips');
  m.add(xf(chain(T(0, 0.655, 0), S(1, 1, 0.76)), cylinder(0.165, 0.165, 0.055, 8, { phase: Math.PI / 8 })), 'secondary', 'hips');
  // arms
  for (const s of ['L', 'R']) {
    const sh = J[`upperarm.${s}`], el = J[`forearm.${s}`], ha = J[`hand.${s}`];
    m.add(xf(T(...sh), sphere(0.068, 6, 4)), sleeves, `upperarm.${s}`);
    m.add(between(sh, el, 0.056, 0.05, 6), sleeves, `upperarm.${s}`);
    m.add(between(el, ha, 0.05, 0.043, 6), sleeves, `forearm.${s}`);
    m.add(xf(T(ha[0], ha[1] + 0.065, ha[2]), cylinder(0.05, 0.05, 0.035, 6)), 'secondary', `forearm.${s}`); // cuff
    m.add(xf(chain(T(ha[0], ha[1] - 0.03, ha[2]), S(0.9, 1.1, 1)), sphere(0.048, 6, 4)), 'skin', `hand.${s}`);
  }
  // legs + boots
  for (const s of ['L', 'R']) {
    const th = J[`thigh.${s}`], sn = J[`shin.${s}`], ft = J[`foot.${s}`];
    m.add(between(th, sn, 0.072, 0.06, 6), 'cloth', `thigh.${s}`);
    m.add(between(sn, [ft[0], 0.16, ft[2]], 0.06, 0.055, 6), 'cloth', `shin.${s}`);
    m.add(xf(T(ft[0], 0.085, ft[2] + 0.03), box(0.12, 0.17, 0.2)), 'secondary', `foot.${s}`);
  }
}

// Hood around the head, open at the face.
function hood(m, material = 'primary') {
  const tris = xf(chain(T(HEAD_C[0], HEAD_C[1], HEAD_C[2] - 0.015), S(1, 1.06, 1.04)), sphere(0.232, 10, 7, { to: 6 / 7 }))
    .filter((t) => { const c = t.reduce((a, p) => [a[0] + p[0] / 3, a[1] + p[1] / 3, a[2] + p[2] / 3], [0, 0, 0]); return !(c[2] > 0.06 && c[1] < 1.47 && c[1] > 1.18); });
  m.add(tris, material, 'head');
  m.add(between([0, 1.5, -0.14], [0, 1.36, -0.36], 0.07, 0, 6), material, 'head'); // hood tip
  m.add(xf(chain(T(0, 1.0, -0.01), S(1, 1, 0.85)), cylinder(0.24, 0.12, 0.17, 8, { phase: Math.PI / 8 })), material, 'chest'); // mantle
}

// Cape / cloak hanging from cape.1 (rows top to bottom, curved around the back).
function cape(m, bottomY, { widthTop = 0.18, widthBottom = 0.3, material = 'primary' } = {}) {
  const rows = 5, cols = 6; const grid = [];
  for (let r = 0; r < rows; r++) {
    const f = r / (rows - 1); const y = 1.07 + (bottomY - 1.07) * f; const w = widthTop + (widthBottom - widthTop) * f; const row = [];
    for (let c = 0; c < cols; c++) { const u = c / (cols - 1) - 0.5; row.push([u * 2 * w, y, -0.15 - 0.09 * f - 0.07 * Math.cos(u * Math.PI) * (0.4 + f)]); }
    grid.push(row);
  }
  m.add(sheet(grid, 0.025), material, capeJoint);
}

function staff(m) { // tier A, right hand
  const h = J['hand.R']; const x = h[0] - 0.005, z = h[2] + 0.03;
  m.add(between([x, 0.04, z], [x, 1.5, z], 0.024, 0.022, 6), 'wood', 'hand.R');
  m.add(xf(T(x, 1.53, z), sphere(0.05, 6, 4)), 'wood', 'hand.R');
  m.add(xf(T(x, 1.42, z), cylinder(0.032, 0.032, 0.04, 6)), 'secondary', 'hand.R');
}
function sword(m, joint, { length = 0.42, guard = 'metal' } = {}) { // held in the right hand, blade pointing forward-down
  const h = J[joint]; const grip = [h[0], h[1] - 0.03, h[2] + 0.02];
  const dir = [0, -Math.cos(deg(35)), Math.sin(deg(35))];
  const at = (d) => [grip[0] + dir[0] * d, grip[1] + dir[1] * d, grip[2] + dir[2] * d];
  m.add(between(at(-0.07), at(0.04), 0.018, 0.018, 5), 'wood', joint);
  m.add(xf(chain(T(...at(0.05)), RX(deg(-35))), box(0.16, 0.025, 0.035)), guard, joint);
  m.add(xf(chain(T(...at(0.06)), RX(deg(-35)), T(0, -length / 2, 0)), prism([[-0.022, length / 2 - 0.02], [-0.022, -length / 2 + 0.05], [0, -length / 2], [0.022, -length / 2 + 0.05], [0.022, length / 2 - 0.02]], 0.012)), 'metal', joint);
}
function shield(m) { // round shield on the left forearm, facing outward/forward
  const c = [0.37, 0.8, 0.06];
  const orient = chain(T(...c), RY(deg(-40)), RZ(deg(-90)));
  m.add(xf(chain(orient, T(0, -0.025, 0)), cylinder(0.2, 0.2, 0.05, 10)), 'wood', 'forearm.L');
  m.add(xf(chain(orient, T(0, 0.0, 0)), torus(0.2, 0.022, 10, 4)), 'trim', 'forearm.L');
  m.add(xf(chain(orient, T(0, 0.025, 0)), sphere(0.055, 6, 4, { to: 0.5 })), 'metal', 'forearm.L');
}
function lantern(m) { // tier B, left hand
  const h = J['hand.L']; const x = h[0] + 0.01, z = h[2] + 0.02;
  m.add(between([x, h[1] - 0.04, z], [x, 0.53, z], 0.008, 0.008, 4), 'metal', 'hand.L');
  m.add(xf(T(x, 0.5, z), cylinder(0.055, 0.02, 0.04, 6)), 'metal', 'hand.L');
  m.add(xf(T(x, 0.4, z), cylinder(0.042, 0.042, 0.1, 6)), 'glow', 'hand.L');
  m.add(xf(T(x, 0.38, z), cylinder(0.055, 0.055, 0.022, 6)), 'metal', 'hand.L');
}
function scabbard(m) { // tier B, at the left hip
  m.add(between([0.17, 0.7, 0.05], [0.25, 0.3, -0.07], 0.028, 0.022, 5), 'secondary', 'hips');
  m.add(between([0.155, 0.78, 0.09], [0.17, 0.7, 0.05], 0.016, 0.016, 5), 'wood', 'hips');
  m.add(xf(chain(T(0.168, 0.715, 0.055), RX(deg(-17))), box(0.11, 0.022, 0.03)), 'metal', 'hips');
}
function buckle(m, mat = 'metal') { m.add(xf(T(0, 0.682, 0.128), box(0.07, 0.055, 0.02)), mat, 'hips'); }
function pauldrons(m, r, mat = 'metal', trimRing = false) {
  for (const s of ['L', 'R']) {
    const p = J[`upperarm.${s}`]; const sx = s === 'L' ? 1 : -1;
    m.add(xf(chain(T(p[0] + 0.02 * sx, p[1] + 0.01, p[2]), RZ(deg(-25 * sx)), S(1, 0.8, 1)), sphere(r, 8, 6, { to: 4 / 6 })), mat, `upperarm.${s}`);
    if (trimRing) m.add(xf(chain(T(p[0] + 0.045 * sx, p[1] - 0.025, p[2]), RZ(deg(-25 * sx))), torus(r * 0.93, 0.014, 8, 3)), 'trim', `upperarm.${s}`);
  }
}
function plateBody(m, mat = 'metal') {
  m.add(xf(chain(T(0, 0.7, 0), S(1, 1, 0.76)), cylinder(0.165, 0.205, 0.39, 8, { phase: Math.PI / 8 })), mat, torsoJoint);
  for (const s of ['L', 'R']) {
    const el = J[`forearm.${s}`], ha = J[`hand.${s}`], sn = J[`shin.${s}`], ft = J[`foot.${s}`];
    m.add(between(el, [ha[0], ha[1] + 0.06, ha[2]], 0.058, 0.052, 6), mat, `forearm.${s}`);
    m.add(between([sn[0], sn[1] + 0.03, sn[2]], [ft[0], 0.15, ft[2]], 0.068, 0.062, 6), mat, `shin.${s}`);
    m.add(xf(T(sn[0], sn[1], sn[2] + 0.03), sphere(0.05, 6, 4)), mat, `shin.${s}`); // knee cop
  }
}
function runeRing(m) { // tier D: 12 runes on a thin ring, rotated in code around fx.ring
  const c = J['fx.ring'];
  m.add(xf(T(...c), torus(0.4, 0.008, 24, 3)), 'glow', 'fx.ring');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    m.add(xf(chain(T(c[0] + Math.cos(a) * 0.4, c[1], c[2] - Math.sin(a) * 0.4), RY(a), RZ(deg(45))), box(0.035, 0.035, 0.012)), 'glow', 'fx.ring');
  }
}
function motes(m) { // tier E: 3 orbiting motes around fx.orbit (spun in code)
  const c = J['fx.orbit'];
  [[0, 0.1], [120, -0.12], [240, 0.32]].forEach(([a, dy]) => {
    const r = deg(a); m.add(xf(T(c[0] + Math.cos(r) * 0.55, c[1] + dy, c[2] - Math.sin(r) * 0.55), sphere(0.035, 4, 2)), 'glow', 'fx.orbit');
  });
}

export function buildAvatar(tier) {
  const m = new Model(); m.meshName = 'body';
  for (const [k, v] of Object.entries(AVATAR_COLORS)) m.material(k, v, k === 'glow' ? { emissive: v } : k === 'metal' ? { roughness: 0.45, metallic: 0.6 } : {});
  for (const n of JOINT_NAMES) m.joint(n, PARENT[n], J[n]);

  if (tier === 'a') {
    base(m);
    m.add(xf(chain(T(...HEAD_C), S(1.04, 1.06, 1.04)), sphere(0.2, 10, 7, { to: 3 / 7 })), 'secondary', 'head'); // head wrap
    m.add(xf(chain(T(0, 1.4, 0.0), S(1.04, 1, 1.04)), torus(0.198, 0.02, 10, 3)), 'secondary', 'head'); // band
    m.add(xf(chain(T(0, 0.9, 0), RZ(deg(-38)), S(1, 1, 0.78)), torus(0.19, 0.022, 10, 3)), 'secondary', 'chest'); // sash
    staff(m);
  } else if (tier === 'b') {
    base(m); hood(m); cape(m, 0.42); buckle(m); scabbard(m); lantern(m);
  } else if (tier === 'c') {
    base(m); cape(m, 0.5, { widthBottom: 0.26, material: 'secondary' }); buckle(m);
    m.add(xf(chain(T(...HEAD_C), S(1.06, 1.06, 1.06)), sphere(0.205, 10, 7, { to: 3 / 7 })), 'metal', 'head'); // half-helm
    m.add(xf(T(HEAD_C[0], 1.415, HEAD_C[2]), torus(0.213, 0.016, 10, 3)), 'metal', 'head');
    m.add(xf(T(0, 1.385, 0.232), box(0.03, 0.09, 0.025)), 'metal', 'head'); // nose guard
    pauldrons(m, 0.095); shield(m); sword(m, 'hand.R', { length: 0.42 });
  } else if (tier === 'd') {
    base(m, { eyes: false, sleeves: 'secondary' }); plateBody(m); cape(m, 0.14, { widthBottom: 0.34 }); buckle(m, 'trim');
    m.add(xf(chain(T(...HEAD_C), S(1.07, 1.08, 1.07)), sphere(0.205, 10, 7, { to: 6 / 7 })), 'metal', 'head'); // great helm
    m.add(xf(T(0, 1.37, 0.225), box(0.24, 0.035, 0.03)), 'cloth', 'head'); // visor slit
    m.add(xf(T(0, 1.6, -0.02), box(0.035, 0.1, 0.26)), 'trim', 'head'); // crest
    pauldrons(m, 0.11); runeRing(m); sword(m, 'hand.R', { length: 0.6, guard: 'trim' });
  } else if (tier === 'e') {
    base(m, { sleeves: 'secondary' }); plateBody(m); cape(m, 0.1, { widthTop: 0.2, widthBottom: 0.38 }); buckle(m, 'trim');
    hood(m);
    m.add(xf(chain(T(0, 1.445, 0.0), S(1.06, 1, 1.08)), torus(0.215, 0.02, 12, 3)), 'trim', 'head'); // circlet
    m.add(xf(chain(T(0, 1.47, 0.245), RZ(deg(45))), box(0.045, 0.045, 0.03)), 'glow', 'head'); // gem
    for (const y of [0.8, 0.98]) m.add(xf(chain(T(0, y, 0), S(1, 1, 0.77)), torus(0.175 + (0.04 * (y - 0.7)) / 0.39, 0.014, 8, 3)), 'trim', torsoJoint);
    m.add(xf(chain(T(0, 0.93, 0.152), RZ(deg(45))), box(0.07, 0.07, 0.03)), 'glow', 'chest'); // chest emblem
    pauldrons(m, 0.115, 'metal', true); motes(m); sword(m, 'hand.R', { length: 0.62, guard: 'trim' });
  }
  m.clips = clips();
  return m;
}

// ---- animation clips (same for every tier; fx.* joints are left to code) ----
function clips() {
  const rest = Object.fromEntries(JOINT_NAMES.map((n) => [n, sub(J[n], PARENT[n] ? J[PARENT[n]] : [0, 0, 0])]));
  const ANIM = ['hips', 'spine', 'chest', 'neck', 'head', 'upperarm.L', 'forearm.L', 'upperarm.R', 'forearm.R', 'thigh.L', 'shin.L', 'thigh.R', 'shin.R', 'cape.1', 'cape.2'];
  // keys: [{t, rot: {joint: [x,y,z] deg}, hipsY: dy}]
  const make = (name, keys) => {
    const times = keys.map((k) => k.t);
    const tracks = ANIM.map((j) => ({ joint: j, path: 'rotation', times, values: keys.map((k) => quatFromEuler(...(k.rot[j] || [0, 0, 0]))) }));
    tracks.push({ joint: 'hips', path: 'translation', times, values: keys.map((k) => [rest.hips[0], rest.hips[1] + (k.hipsY || 0), rest.hips[2]]) });
    return { name, tracks };
  };
  const armsRest = (l = 0, r = 0, f = 0) => ({ 'upperarm.L': [0, 0, l], 'upperarm.R': [0, 0, -r], 'forearm.L': [-f, 0, 0], 'forearm.R': [-f, 0, 0] });
  const idle = make('idle', [0, 0.6, 1.2, 1.8, 2.4].map((t, i) => {
    const b = Math.sin((i / 4) * Math.PI * 2); // breathing cycle
    return { t, hipsY: -0.008 * (1 - Math.cos((i / 4) * Math.PI * 2)) / 2,
      rot: { chest: [-1.5 * b, 0, 0], head: [1.5 * b, 2 * b, 0], ...armsRest(3 + 2 * b, 3 + 2 * b, 4), 'cape.1': [4 + 2 * b, 0, 0], 'cape.2': [3 - 3 * b, 0, 0] } };
  }));
  const cheer = make('cheer', [
    { t: 0, rot: { ...armsRest(3, 3, 4), 'cape.1': [4, 0, 0] } },
    { t: 0.2, hipsY: -0.05, rot: { spine: [8, 0, 0], ...armsRest(15, 15, 30), 'thigh.L': [-15, 0, 0], 'thigh.R': [-15, 0, 0], 'shin.L': [25, 0, 0], 'shin.R': [25, 0, 0], 'cape.1': [6, 0, 0] } },
    { t: 0.5, hipsY: 0.14, rot: { spine: [-6, 0, 0], head: [-12, 0, 0], ...armsRest(155, 155, 10), 'thigh.L': [0, 0, 6], 'thigh.R': [0, 0, -6], 'cape.1': [25, 0, 0], 'cape.2': [15, 0, 0] } },
    { t: 0.8, hipsY: -0.03, rot: { spine: [5, 0, 0], ...armsRest(140, 140, 20), 'thigh.L': [-10, 0, 0], 'thigh.R': [-10, 0, 0], 'shin.L': [18, 0, 0], 'shin.R': [18, 0, 0], 'cape.1': [12, 0, 0], 'cape.2': [-6, 0, 0] } },
    { t: 1.2, rot: { ...armsRest(3, 3, 4), 'cape.1': [4, 0, 0] } },
  ]);
  const rankUp = make('rank-up', [
    { t: 0, rot: { ...armsRest(3, 3, 4), 'cape.1': [4, 0, 0] } },
    { t: 0.6, hipsY: 0.06, rot: { chest: [-4, 0, 0], head: [-8, 0, 0], ...armsRest(55, 55, 10), 'cape.1': [10, 0, 0], 'cape.2': [6, 0, 0] } },
    { t: 1.2, hipsY: 0.28, rot: { chest: [-9, 0, 0], head: [-16, 0, 0], ...armsRest(80, 80, 0), 'thigh.L': [6, 0, 4], 'thigh.R': [6, 0, -4], 'shin.L': [12, 0, 0], 'shin.R': [12, 0, 0], 'cape.1': [22, 0, 0], 'cape.2': [14, 0, 0] } },
    { t: 1.8, hipsY: 0.26, rot: { chest: [-9, 0, 0], head: [-14, 0, 0], ...armsRest(82, 82, 0), 'thigh.L': [6, 0, 4], 'thigh.R': [6, 0, -4], 'shin.L': [12, 0, 0], 'shin.R': [12, 0, 0], 'cape.1': [18, 0, 0], 'cape.2': [10, 0, 0] } },
    { t: 2.4, rot: { ...armsRest(3, 3, 4), 'cape.1': [4, 0, 0] } },
  ]);
  return [idle, cheer, rankUp];
}
export { mirror, RX };
