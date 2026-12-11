// Asset budgets (ROM-205, 3D checks removed in ROM-241). Run after `npm run build`: node scripts/check-budgets.mjs
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const web = join(root, "apps/web");
const errors = [];
const fail = (m) => errors.push(m);

// 0. Illustrations (ADR 0003 D7): independent block, kept first. WebP only, per-file and total budgets, full set.
{
  const dir = join(web, "public/illustrations");
  const KB = 1024;
  const limits = { avatars: 150 * KB, scenes: 300 * KB };
  const MAX_ILLUSTRATIONS_TOTAL = 15 * KB * KB;
  const universes = ["classic", "fantasy", "cyberpunk"];
  const expected = new Set();
  for (const u of universes) {
    for (const c of ["lena", "sana", "idris", "mael"])
      for (const a of ["a", "b", "c", "d", "e"]) expected.add(`avatars/${u}/${c}-${a}.webp`);
    for (const s of ["hub", "map", "merchant"]) expected.add(`scenes/${u}/${s}.webp`);
  }
  const listAll = (d) =>
    existsSync(d)
      ? readdirSync(d, { withFileTypes: true }).flatMap((e) =>
          e.isDirectory() ? listAll(join(d, e.name)) : [join(d, e.name)],
        )
      : [];
  const files = listAll(dir).map((f) => f.slice(dir.length + 1).split("\\").join("/")).sort();
  let sum = 0;
  for (const rel of files) {
    const size = statSync(join(dir, rel)).size;
    sum += size;
    const kind = rel.split("/")[0];
    if ((kind === "avatars" || kind === "scenes") && !rel.endsWith(".webp")) fail(`illustrations/${rel}: not a .webp file`);
    if (limits[kind] !== undefined && size > limits[kind]) fail(`illustrations/${rel}: ${size} B exceeds ${limits[kind]} B (${limits[kind] / KB} KB)`);
    if (!expected.has(rel)) fail(`illustrations/${rel}: unexpected file`);
  }
  for (const rel of expected) if (!files.includes(rel)) fail(`illustrations/${rel}: missing`);
  if (sum > MAX_ILLUSTRATIONS_TOTAL) fail(`illustrations total ${sum} B exceeds ${MAX_ILLUSTRATIONS_TOTAL} B (15 MB)`);
  console.log(`illustrations: ${files.length} files, total ${sum} B`);
}

if (errors.length) {
  console.error("BUDGET CHECK FAILED:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log("OK: asset budgets");
