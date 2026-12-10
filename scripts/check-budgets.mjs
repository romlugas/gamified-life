// Asset and bundle budgets (ROM-205). Run after `npm run build`: node scripts/check-budgets.mjs
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const web = join(root, "apps/web");
const MAX_GLB = 500 * 1024;
const MAX_TOTAL = 3 * 1024 * 1024;
const errors = [];
const fail = (m) => errors.push(m);

// 1. Models: each .glb <= 500 KB, total <= 3 MB.
const modelsDir = join(web, "public/models");
let total = 0;
for (const f of readdirSync(modelsDir).filter((n) => n.endsWith(".glb")).sort()) {
  const size = statSync(join(modelsDir, f)).size;
  total += size;
  if (size > MAX_GLB) fail(`${f}: ${size} B exceeds ${MAX_GLB} B (500 KB)`);
}
if (total > MAX_TOTAL) fail(`models total ${total} B exceeds ${MAX_TOTAL} B (3 MB)`);
console.log(`models: total ${total} B`);

// 2. Decoders present.
for (const f of ["basis/basis_transcoder.js", "basis/basis_transcoder.wasm"]) {
  if (!existsSync(join(web, "public/decoders", f))) fail(`missing decoder public/decoders/${f}`);
}

// 3. No remote decoder URL in the source (decoders are self-hosted).
const remote = /https:\/\/[^\s"'`]*(gstatic|jsdelivr|unpkg|cdn|draco|basis)[^\s"'`]*/i;
const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(d, e.name)) : /\.(tsx?|jsx?|mjs)$/.test(e.name) ? [join(d, e.name)] : [],
  );
for (const file of walk(join(web, "src"))) {
  const m = readFileSync(file, "utf8").match(remote);
  if (m) fail(`${file.slice(root.length + 1)}: remote URL ${m[0]}`);
}

// 4. three / r3f not in the first-load JS of any route except the 3D dashboard (/).
const next = join(web, ".next");
const chunksDir = join(next, "static/chunks");
if (!existsSync(chunksDir)) {
  fail("no build output (run `npm run build` first)");
} else {
  const threeChunks = new Set(
    readdirSync(chunksDir)
      .filter((n) => n.endsWith(".js"))
      .filter((n) => /WebGLRenderer/.test(readFileSync(join(chunksDir, n), "utf8")))
      .map((n) => `static/chunks/${n}`),
  );
  if (threeChunks.size === 0) fail("no three.js chunk found in the build (check is vacuous)");
  const base = JSON.parse(readFileSync(join(next, "build-manifest.json"), "utf8")).rootMainFiles ?? [];
  const appDir = join(next, "server/app");
  const manifests = [];
  const find = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) find(join(d, e.name));
      else if (e.name === "page_client-reference-manifest.js") manifests.push(join(d, e.name));
    }
  };
  find(appDir);
  let checked = 0;
  for (const mf of manifests) {
    const route = "/" + mf.slice(appDir.length + 1, -"/page_client-reference-manifest.js".length)
      .replace(/\([^)]*\)\/?/g, "").replace(/\/$/, "");
    if (route === "/" ) continue; // the 3D dashboard may load the scene lazily; skipped here
    const g = {};
    globalThis.__RSC_MANIFEST = g;
    // eslint-disable-next-line no-new-func
    new Function(readFileSync(mf, "utf8"))();
    const entry = Object.values(g)[0]?.entryJSFiles ?? {};
    const first = new Set([...base, ...Object.values(entry).flat()]);
    checked++;
    for (const c of first) if (threeChunks.has(c)) fail(`route ${route}: first-load JS includes three chunk ${c}`);
  }
  console.log(`bundles: ${checked} non-dashboard routes checked, ${threeChunks.size} three chunk(s)`);
}

if (errors.length) {
  console.error("BUDGET CHECK FAILED:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log("OK: asset and bundle budgets");
