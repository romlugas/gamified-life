// Tiny low-poly modelling kit: math, primitives, rigid skinning, glTF export, previews.
// Original work for Gamified Life (ROM-201). No external model data is used.
import { Document, NodeIO } from '@gltf-transform/core';
import { deflateSync } from 'node:zlib';

// ---------- math ----------
export const deg = (d) => (d * Math.PI) / 180;
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// 4x4 column-major matrices (glTF convention)
export const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s;
  }
  return o;
}
export const T = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
export const S = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
export function RX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }
export function RY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }
export function RZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
export const chain = (...ms) => ms.reduce((acc, m) => mul(acc, m), I());
export const apply = (m, p) => [
  m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
  m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
  m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
];
const det3 = (m) => m[0] * (m[5] * m[10] - m[9] * m[6]) - m[4] * (m[1] * m[10] - m[9] * m[2]) + m[8] * (m[1] * m[6] - m[5] * m[2]);
// Matrix that maps the unit Y axis [0,1,0] onto direction d (for cylinders between two points)
export function alignY(d) {
  const y = norm(d);
  const ref = Math.abs(y[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0];
  const x = norm(cross(ref, y)); const z = cross(x, y);
  // ensure right-handed: x × y = z
  return [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, 0, 0, 0, 1];
}
export function quatFromEuler(xd, yd, zd) { // XYZ order (three.js default), degrees
  const [x, y, z] = [deg(xd) / 2, deg(yd) / 2, deg(zd) / 2];
  const c1 = Math.cos(x), c2 = Math.cos(y), c3 = Math.cos(z), s1 = Math.sin(x), s2 = Math.sin(y), s3 = Math.sin(z);
  return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3];
}
export function matFromQuat([x, y, z, w]) {
  return [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0,
    2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0,
    2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, 0, 0, 0, 1];
}

// ---------- primitives: arrays of triangles [[p0,p1,p2], ...], CCW = outward ----------
const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];
export function cylinder(rb, rt, h, n, { capB = true, capT = true, phase = 0 } = {}) {
  const tris = [];
  const ring = (r, y) => Array.from({ length: n }, (_, i) => { const a = phase + (i / n) * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
  const B = ring(rb, 0), Tp = ring(rt, h);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (rt === 0) tris.push([B[i], B[j], [0, h, 0]]);
    else if (rb === 0) tris.push([[0, 0, 0], Tp[j], Tp[i]]);
    else tris.push(...quad(B[i], B[j], Tp[j], Tp[i]));
    if (capB && rb > 0) tris.push([[0, 0, 0], B[j], B[i]]);
    if (capT && rt > 0) tris.push([[0, h, 0], Tp[i], Tp[j]]);
  }
  return tris;
}
export function box(w, h, d) {
  const x = w / 2, y = h / 2, z = d / 2;
  const p = (i, j, k) => [i * x, j * y, k * z];
  return [
    ...quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)), // +z
    ...quad(p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1)), // -z
    ...quad(p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1)), // +x
    ...quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1)), // -x
    ...quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)), // +y
    ...quad(p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)), // -y
  ];
}
// Low-poly UV sphere centred on the origin, optional partial latitude range (0 = top pole, 1 = bottom pole)
export function sphere(r, w, h, { from = 0, to = 1, phase = 0 } = {}) {
  const tris = [];
  const pt = (i, j) => { const th = (j / h) * Math.PI, ph = phase + (i / w) * Math.PI * 2; return [Math.sin(th) * Math.sin(ph) * r, Math.cos(th) * r, Math.sin(th) * Math.cos(ph) * r]; };
  const j0 = Math.round(from * h), j1 = Math.round(to * h);
  for (let j = j0; j < j1; j++) for (let i = 0; i < w; i++) {
    const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
    if (j === 0) tris.push([a, d, c]); else if (j === h - 1) tris.push([a, d, b]); else tris.push(...quad(a, d, c, b));
  }
  return tris;
}
export function torus(R, r, nM, nm, { arc = Math.PI * 2 } = {}) {
  const tris = []; const full = Math.abs(arc - Math.PI * 2) < 1e-6;
  const pt = (i, j) => { const u = (i / nM) * arc, v = (j / nm) * Math.PI * 2; const rr = R + r * Math.cos(v); return [Math.cos(u) * rr, r * Math.sin(v), -Math.sin(u) * rr]; };
  for (let i = 0; i < (full ? nM : nM); i++) for (let j = 0; j < nm; j++) tris.push(...quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)));
  return tris;
}
// Extruded convex-or-not 2D outline in the XY plane, thickness along Z (centred). Points CCW seen from +Z.
export function prism(outline, depth) {
  const tris = []; const z = depth / 2; const n = outline.length;
  const F = outline.map(([x, y]) => [x, y, z]), Bk = outline.map(([x, y]) => [x, y, -z]);
  for (let i = 1; i < n - 1; i++) { tris.push([F[0], F[i], F[i + 1]]); tris.push([Bk[0], Bk[i + 1], Bk[i]]); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; tris.push(...quad(F[i], Bk[i], Bk[j], F[j])); }
  return tris;
}
// A thick curved sheet from a grid of points (rows x cols); thickness along the per-row offset vector
export function sheet(grid, thick) {
  const tris = []; const R = grid.length, C = grid[0].length;
  const off = (r, c) => {
    const a = grid[r][Math.min(c + 1, C - 1)], b = grid[r][Math.max(c - 1, 0)], u = grid[Math.min(r + 1, R - 1)][c], d = grid[Math.max(r - 1, 0)][c];
    return scale3(norm(cross(sub(a, b), sub(u, d))), thick / 2);
  };
  const F = grid.map((row, r) => row.map((p, c) => sub(p, off(r, c)))), Bk = grid.map((row, r) => row.map((p, c) => add(p, off(r, c))));
  for (let r = 0; r < R - 1; r++) for (let c = 0; c < C - 1; c++) {
    tris.push(...quad(F[r][c], F[r + 1][c], F[r + 1][c + 1], F[r][c + 1]));
    tris.push(...quad(Bk[r][c], Bk[r][c + 1], Bk[r + 1][c + 1], Bk[r + 1][c]));
  }
  for (let r = 0; r < R - 1; r++) { tris.push(...quad(F[r][0], Bk[r][0], Bk[r + 1][0], F[r + 1][0])); tris.push(...quad(F[r][C - 1], F[r + 1][C - 1], Bk[r + 1][C - 1], Bk[r][C - 1])); }
  for (let c = 0; c < C - 1; c++) { tris.push(...quad(F[0][c], F[0][c + 1], Bk[0][c + 1], Bk[0][c])); tris.push(...quad(F[R - 1][c], Bk[R - 1][c], Bk[R - 1][c + 1], F[R - 1][c + 1])); }
  return tris;
}
export function xf(m, tris) {
  const flip = det3(m) < 0;
  return tris.map((t) => { const p = t.map((v) => apply(m, v)); return flip ? [p[0], p[2], p[1]] : p; });
}
export function between(a, b, rb, rt, n, opts) { // cylinder from point a to point b
  const d = sub(b, a); return xf(chain(T(...a), alignY(d)), cylinder(rb, rt, len(d), n, opts));
}
// Flip every triangle that points towards `inside` (use only for convex-ish parts)
export function orientOut(tris, inside) {
  return tris.map((t) => { const n = cross(sub(t[1], t[0]), sub(t[2], t[0])); const c = scale3(add(add(t[0], t[1]), t[2]), 1 / 3); return dot(n, sub(c, inside)) < 0 ? [t[0], t[2], t[1]] : t; });
}

// ---------- model container ----------
// parts: { tris, material, joint | jointFn(p) } ; joints: [{ name, parent, pos(world) }]
export class Model {
  constructor() { this.parts = []; this.materials = new Map(); this.joints = []; this.nodes = []; this.clips = []; }
  material(name, hex, extra = {}) { this.materials.set(name, { hex, ...extra }); return name; }
  joint(name, parent, pos) { this.joints.push({ name, parent, pos }); }
  add(tris, material, joint, node = null) { this.parts.push({ tris, material, joint, node }); }
  triCount() { return this.parts.reduce((s, p) => s + p.tris.length, 0); }
}

const srgbToLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const hexToLin = (hex) => hexToRgb(hex).map(srgbToLin);

function flatArrays(tris, jointIdx) {
  const pos = new Float32Array(tris.length * 9), nor = new Float32Array(tris.length * 9);
  const jn = jointIdx ? new Uint16Array(tris.length * 12) : null, wt = jointIdx ? new Float32Array(tris.length * 12) : null;
  tris.forEach((t, i) => {
    const n = norm(cross(sub(t[1], t[0]), sub(t[2], t[0])));
    t.forEach((p, k) => {
      pos.set(p, i * 9 + k * 3); nor.set(n, i * 9 + k * 3);
      if (jn) { jn[(i * 3 + k) * 4] = jointIdx(p); wt[(i * 3 + k) * 4] = 1; }
    });
  });
  return { pos, nor, jn, wt };
}

// Export: skinned (one skinned mesh, one primitive per material) when model.joints is set,
// otherwise a static node tree (model.nodes: [{name, parent, pos}]; parts carry `node`).
export async function exportGlb(model, file, { sceneName }) {
  const doc = new Document(); const buf = doc.createBuffer();
  const scene = doc.createScene(sceneName);
  const mats = new Map();
  for (const [name, m] of model.materials) {
    const mat = doc.createMaterial(name).setBaseColorFactor([...hexToLin(m.hex), 1]).setRoughnessFactor(m.roughness ?? 0.8).setMetallicFactor(m.metallic ?? 0);
    if (m.emissive) mat.setEmissiveFactor(hexToLin(m.emissive));
    if (m.doubleSided) mat.setDoubleSided(true);
    mats.set(name, mat);
  }
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  const byMat = (parts) => { const g = new Map(); for (const p of parts) { if (!g.has(p.material)) g.set(p.material, []); g.get(p.material).push(p); } return g; };

  if (model.joints.length) {
    const jIndex = new Map(model.joints.map((j, i) => [j.name, i]));
    const nodes = new Map();
    for (const j of model.joints) {
      const parentPos = j.parent ? model.joints[jIndex.get(j.parent)].pos : [0, 0, 0];
      const n = doc.createNode(j.name).setTranslation(sub(j.pos, parentPos)); nodes.set(j.name, n);
      if (j.parent) nodes.get(j.parent).addChild(n);
    }
    const ibm = new Float32Array(model.joints.length * 16);
    model.joints.forEach((j, i) => ibm.set(T(-j.pos[0], -j.pos[1], -j.pos[2]), i * 16));
    const skin = doc.createSkin('rig').setSkeleton(nodes.get(model.joints[0].name)).setInverseBindMatrices(acc('MAT4', ibm));
    model.joints.forEach((j) => skin.addJoint(nodes.get(j.name)));
    const mesh = doc.createMesh(model.meshName || 'body');
    for (const [mname, parts] of byMat(model.parts)) {
      const tris = []; const jl = [];
      for (const p of parts) for (const t of p.tris) { tris.push(t); jl.push(p.joint); }
      let ti = 0; const triJoint = jl.map((j) => j);
      // joint resolver per vertex: rigid per part, or a function of the vertex position
      const flat = { pos: [], nor: [], jn: [], wt: [] };
      const pos = new Float32Array(tris.length * 9), nor = new Float32Array(tris.length * 9), jn = new Uint16Array(tris.length * 12), wt = new Float32Array(tris.length * 12);
      tris.forEach((t, i) => {
        const nn = norm(cross(sub(t[1], t[0]), sub(t[2], t[0])));
        t.forEach((p, k) => {
          pos.set(p, i * 9 + k * 3); nor.set(nn, i * 9 + k * 3);
          const jsel = triJoint[i]; const name = typeof jsel === 'function' ? jsel(p) : jsel;
          if (!jIndex.has(name)) throw new Error(`unknown joint ${name}`);
          jn[(i * 3 + k) * 4] = jIndex.get(name); wt[(i * 3 + k) * 4] = 1;
        });
      });
      void ti; void flat;
      mesh.addPrimitive(doc.createPrimitive().setMaterial(mats.get(mname))
        .setAttribute('POSITION', acc('VEC3', pos)).setAttribute('NORMAL', acc('VEC3', nor))
        .setAttribute('JOINTS_0', acc('VEC4', jn)).setAttribute('WEIGHTS_0', acc('VEC4', wt)));
    }
    // skeleton and skinned mesh both at the scene root (glTF best practice for skins; the scene carries the model name)
    const meshNode = doc.createNode(model.meshName || 'body').setMesh(mesh).setSkin(skin);
    scene.addChild(nodes.get(model.joints[0].name)); scene.addChild(meshNode);
    // animations
    for (const clip of model.clips) {
      const anim = doc.createAnimation(clip.name);
      for (const tr of clip.tracks) {
        const node = nodes.get(tr.joint); if (!node) throw new Error(`clip ${clip.name}: no joint ${tr.joint}`);
        const sampler = doc.createAnimationSampler().setInput(acc('SCALAR', new Float32Array(tr.times))).setInterpolation('LINEAR')
          .setOutput(acc(tr.path === 'rotation' ? 'VEC4' : 'VEC3', new Float32Array(tr.values.flat())));
        anim.addSampler(sampler).addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath(tr.path).setSampler(sampler));
      }
    }
  } else {
    const nodes = new Map(); const nIndex = new Map(model.nodes.map((n) => [n.name, n]));
    for (const n of model.nodes) {
      const parentPos = n.parent ? nIndex.get(n.parent).pos : [0, 0, 0];
      const node = doc.createNode(n.name).setTranslation(sub(n.pos, parentPos)); nodes.set(n.name, node);
      if (n.parent) nodes.get(n.parent).addChild(node); else scene.addChild(node);
      if (n.extras) node.setExtras(n.extras);
    }
    for (const n of model.nodes) {
      const parts = model.parts.filter((p) => p.node === n.name); if (!parts.length) continue;
      const mesh = doc.createMesh(n.name);
      for (const [mname, ps] of byMat(parts)) {
        const tris = ps.flatMap((p) => p.tris).map((t) => t.map((p) => sub(p, n.pos)));
        const { pos, nor } = flatArrays(tris, null);
        mesh.addPrimitive(doc.createPrimitive().setMaterial(mats.get(mname)).setAttribute('POSITION', acc('VEC3', pos)).setAttribute('NORMAL', acc('VEC3', nor)));
      }
      nodes.get(n.name).setMesh(mesh);
    }
    for (const clip of model.clips) {
      const anim = doc.createAnimation(clip.name);
      for (const tr of clip.tracks) {
        const sampler = doc.createAnimationSampler().setInput(acc('SCALAR', new Float32Array(tr.times))).setInterpolation(tr.step ? 'STEP' : 'LINEAR')
          .setOutput(acc(tr.path === 'rotation' ? 'VEC4' : 'VEC3', new Float32Array(tr.values.flat())));
        anim.addSampler(sampler).addChannel(doc.createAnimationChannel().setTargetNode(nodes.get(tr.node)).setTargetPath(tr.path).setSampler(sampler));
      }
    }
  }
  await new NodeIO().write(file, doc);
}

// ---------- posing (for previews) ----------
export function poseMatrices(model, clip, t) {
  const byName = new Map(model.joints.map((j) => [j.name, j]));
  const local = new Map();
  for (const j of model.joints) {
    const pp = j.parent ? byName.get(j.parent).pos : [0, 0, 0];
    local.set(j.name, { t: sub(j.pos, pp), q: [0, 0, 0, 1] });
  }
  if (clip) for (const tr of clip.tracks) {
    let i = 0; while (i < tr.times.length - 2 && tr.times[i + 1] < t) i++;
    const t0 = tr.times[i], t1 = tr.times[i + 1] ?? t0; const f = t1 > t0 ? Math.min(1, Math.max(0, (t - t0) / (t1 - t0))) : 0;
    const a = tr.values[i], b = tr.values[i + 1] ?? a;
    let v = a.map((x, k) => x + (b[k] - x) * f); if (tr.path === 'rotation') { const l = Math.hypot(...v); v = v.map((x) => x / l); }
    local.get(tr.joint)[tr.path === 'rotation' ? 'q' : 't'] = v;
  }
  const world = new Map();
  for (const j of model.joints) {
    const l = local.get(j.name); const m = mul(T(...l.t), matFromQuat(l.q));
    world.set(j.name, j.parent ? mul(world.get(j.parent), m) : m);
  }
  const skinM = new Map(model.joints.map((j) => [j.name, mul(world.get(j.name), T(-j.pos[0], -j.pos[1], -j.pos[2]))]));
  return skinM;
}
export function posedTriangles(model, clip = null, t = 0) {
  const sk = model.joints.length ? poseMatrices(model, clip, t) : null; const out = [];
  for (const p of model.parts) for (const tri of p.tris) {
    const pts = tri.map((v) => { if (!sk) return v; const jn = typeof p.joint === 'function' ? p.joint(v) : p.joint; return apply(sk.get(jn), v); });
    out.push({ pts, material: p.material, node: p.node });
  }
  return out;
}

// ---------- projection + shading shared by PNG and SVG previews ----------
export function project(tris, { yaw = 30, pitch = 12, size = 512, pad = 0.08, bounds = null }) {
  const R = mul(RX(deg(pitch)), RY(deg(-yaw)));
  const light = norm([-0.4, 0.8, 0.6]);
  const items = [];
  for (const t of tris) {
    const p = t.pts.map((v) => apply(R, v));
    const n = norm(cross(sub(p[1], p[0]), sub(p[2], p[0])));
    if (n[2] <= 1e-6) continue; // back-face culling (camera looks down -Z)
    const shade = 0.45 + 0.55 * Math.max(0, dot(n, light));
    items.push({ p, shade, material: t.material, depth: (p[0][2] + p[1][2] + p[2][2]) / 3 });
  }
  let b = bounds;
  if (!b) { const xs = items.flatMap((i) => i.p.map((v) => v[0])), ys = items.flatMap((i) => i.p.map((v) => v[1])); b = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; }
  const span = Math.max(b.x1 - b.x0, b.y1 - b.y0) * (1 + pad * 2);
  const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  const to2d = (v) => [((v[0] - cx) / span + 0.5) * size, ((cy - v[1]) / span + 0.5) * size, v[2]];
  for (const it of items) it.s = it.p.map(to2d);
  return items;
}

export function rasterPng(items, colorOf, size, bg = [245, 246, 250]) {
  const W = size, H = size; const img = new Uint8Array(W * H * 3); const zb = new Float32Array(W * H).fill(-1e9);
  for (let i = 0; i < W * H; i++) img.set(bg, i * 3);
  for (const it of items) {
    const [a, b, c] = it.s; const col = colorOf(it.material).map((x) => Math.min(255, x * it.shade));
    const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), maxX = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), maxY = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(area) < 1e-9) continue;
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
      const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
      const w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * a[2] + w1 * b[2] + w2 * c[2]; const k = y * W + x;
      if (z > zb[k]) { zb[k] = z; img.set(col, k * 3); }
    }
  }
  return encodePng(img, W, H);
}
function crc32(buf) { let c, crc = 0xffffffff; for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xffffffff) >>> 0; }
function encodePng(rgb, W, H) {
  const raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; Buffer.from(rgb.buffer, y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1); }
  const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// SVG: painter's algorithm, 3 shade steps per material, colours through CSS classes so the
// page can recolour with custom properties when the SVG is inlined.
export function svgFrom(items, css, { size, title }) {
  const sorted = [...items].sort((a, b) => a.depth - b.depth);
  const step = (s) => (s > 0.85 ? 1 : s > 0.65 ? 2 : 3);
  const f = (n) => (Math.round(n * 10) / 10).toString();
  const paths = new Map(); // merge same-class triangles into one path element (order kept per run)
  const runs = []; let cur = null;
  for (const it of sorted) {
    const cls = `${css.classOf(it.material)}${step(it.shade)}`;
    if (!cur || cur.cls !== cls) { cur = { cls, d: [] }; runs.push(cur); }
    const [a, b, c] = it.s; cur.d.push(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(c[0])} ${f(c[1])}Z`);
  }
  void paths;
  const body = runs.map((r) => `<path class="${r.cls}" d="${r.d.join('')}"/>`).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="img" aria-labelledby="t">\n<title id="t">${title}</title>\n<style>\n${css.style}\npath{stroke-width:0.6;stroke-linejoin:round}\n</style>\n${body}\n</svg>\n`;
}
