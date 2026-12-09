// Builds every Gamified Life glTF model, compresses it with gltfpack (meshopt) and renders previews.
// Usage: cd docs/design/3d-src && npm install && npm run build
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { NodeIO } from '@gltf-transform/core';
import { MeshoptDecoder } from 'meshoptimizer';
import { exportGlb, posedTriangles, project, rasterPng, svgFrom, hexToRgb } from './lib.mjs';
import { buildAvatar, AVATAR_COLORS, TIERS } from './avatar.mjs';
import { buildStall, STALL_COLORS } from './stall.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(here, '../../../apps/web/public/models');
const PREVIEW = join(here, 'preview');
const IMG = resolve(here, '../img');
const RAW = join(tmpdir(), 'gl-3d-raw');
for (const d of [OUT, PREVIEW, RAW]) mkdirSync(d, { recursive: true });

const GLTFPACK = join(here, 'node_modules/.bin/gltfpack');
// -kn/-km keep the node and material names the app relies on. Skinned avatars use float positions (-vpf)
// so the skinned mesh node keeps an identity transform (no dequantisation matrix on a skinned node).
const pack = (src, dst, extra = []) => execFileSync(GLTFPACK, ['-i', src, '-o', dst, '-cc', '-kn', '-km', '-ke', ...extra], { stdio: 'pipe' });

const report = [];
async function emit(name, model, sceneName) {
  const raw = join(RAW, `${name}.glb`), out = join(OUT, `${name}.glb`);
  await exportGlb(model, raw, { sceneName });
  pack(raw, out, model.joints.length ? ['-vpf'] : []);
  report.push({ name: `${name}.glb`, rawKB: statSync(raw).size / 1024, kB: statSync(out).size / 1024, tris: model.triCount() });
}

const rgb = (colors) => (mat) => hexToRgb(colors[mat]).map((x) => x * 255);
function png(model, colors, file, { clip = null, t = 0, yaw = 30, pitch = 12, size = 512 } = {}) {
  const items = project(posedTriangles(model, clip, t), { yaw, pitch, size });
  writeFileSync(file, rasterPng(items, rgb(colors), size));
}

// ---- avatar tiers ----
const SVG_MATS = ['primary', 'secondary', 'trim', 'skin', 'metal', 'wood', 'cloth', 'glow'];
for (const tier of Object.keys(TIERS)) {
  const m = buildAvatar(tier);
  await emit(`avatar-tier-${tier}`, m, `avatar-tier-${tier}`);
  png(m, AVATAR_COLORS, join(PREVIEW, `avatar-tier-${tier}.png`));
  const cheer = m.clips.find((c) => c.name === 'cheer');
  png(m, AVATAR_COLORS, join(PREVIEW, `avatar-tier-${tier}-cheer.png`), { clip: cheer, t: 0.5, size: 384 });

  // 2D fallback SVG (3d-direction §9): 3 shades per material, recolourable through CSS custom properties
  const items = project(posedTriangles(m), { yaw: 20, pitch: 8, size: 256 });
  const shadeOf = (hex, k) => { const c = hexToRgb(hex).map((x) => Math.round(x * 255 * k)); return `rgb(${c.join(',')})`; };
  const style = SVG_MATS.map((mat) => [1, 2, 3].map((s) => {
    const k = [1, 0.82, 0.64][s - 1]; const dflt = shadeOf(AVATAR_COLORS[mat], k);
    const v = ['primary', 'secondary', 'trim'].includes(mat)
      ? `color-mix(in srgb, var(--avatar-${mat}, ${AVATAR_COLORS[mat]}) ${Math.round(k * 100)}%, black)` : dflt;
    return `.m-${mat}${s}{fill:${dflt};fill:${v};stroke:${dflt};stroke:${v}}`;
  }).join('\n')).join('\n');
  writeFileSync(join(IMG, `avatar-tier-${tier}.svg`), svgFrom(items, { classOf: (mat) => `m-${mat}`, style }, { size: 256, title: `Avatar, tier group ${tier.toUpperCase()} (ranks ${TIERS[tier].ranks})` }));
}

// ---- marketplace stall ----
const stall = buildStall();
await emit('market-stall', stall, 'market-stall');
const hide = (names) => ({ ...stall, parts: stall.parts.filter((p) => !names.includes(p.node)) });
png(hide(['awning-round', 'lock', 'shutter']), STALL_COLORS, join(PREVIEW, 'market-stall.png'), { yaw: 25, pitch: 15 });
const locked = { ...Object.fromEntries(Object.keys(STALL_COLORS).map((k) => [k, '#4A4F5E'])), lock: '#C9CED8' };
png({ ...hide(['awning-round', 'shutter']), parts: hide(['awning-round', 'shutter']).parts.map((p) => (p.node === 'lock' ? { ...p, material: 'lock' } : p)) }, locked, join(PREVIEW, 'market-stall-locked.png'), { yaw: 25, pitch: 15, size: 384 });
png(hide(['awning-flat', 'lock']), { ...STALL_COLORS, awning: '#F5C542' }, join(PREVIEW, 'market-stall-round-purchased.png'), { yaw: 25, pitch: 15, size: 384 });

// ---- verify: the packed files decode with meshopt and keep their names ----
await MeshoptDecoder.ready;
const { EXTMeshoptCompression, KHRMeshQuantization } = await import('@gltf-transform/extensions').catch(() => ({}));
const io = new NodeIO();
if (EXTMeshoptCompression) io.registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
for (const r of report) {
  const doc = await io.read(join(OUT, r.name)); const root = doc.getRoot();
  r.nodes = root.listNodes().map((n) => n.getName());
  r.materials = root.listMaterials().map((m) => m.getName());
  r.animations = root.listAnimations().map((a) => `${a.getName()} (${a.listSamplers().reduce((mx, s) => Math.max(mx, s.getInput().getMax([])[0]), 0).toFixed(1)} s)`);
}
const total = report.reduce((s, r) => s + r.kB, 0);
writeFileSync(join(here, 'build-report.json'), `${JSON.stringify({ totalKB: +total.toFixed(1), files: report.map((r) => ({ ...r, rawKB: +r.rawKB.toFixed(1), kB: +r.kB.toFixed(1) })) }, null, 2)}\n`);
for (const r of report) console.log(`${r.name.padEnd(22)} ${r.kB.toFixed(1).padStart(7)} KB (raw ${r.rawKB.toFixed(0)} KB) ${String(r.tris).padStart(5)} tris  anims: ${r.animations.join(', ') || '-'}`);
console.log(`total ${total.toFixed(1)} KB`);
const over = report.filter((r) => r.kB > 500);
if (over.length || total > 3072) { console.error('BUDGET EXCEEDED'); process.exit(1); }

