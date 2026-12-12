// Asset budgets (ROM-205, 3D checks removed in ROM-241). Run after `npm run build`: node scripts/check-budgets.mjs
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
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
    if (kind === "avatars-chibi") continue; // checked in block 0b (ADR 0004 D6)
    if (!expected.has(rel)) fail(`illustrations/${rel}: unexpected file`);
  }
  for (const rel of expected) if (!files.includes(rel)) fail(`illustrations/${rel}: missing`);
  if (sum > MAX_ILLUSTRATIONS_TOTAL) fail(`illustrations total ${sum} B exceeds ${MAX_ILLUSTRATIONS_TOTAL} B (15 MB)`);
  console.log(`illustrations: ${files.length} files, total ${sum} B`);
}

// 0b. Chibi sprites (ADR 0004 D5, D6): every file under avatars-chibi/ is a 64 x 96 WebP with an alpha channel,
// at most 8 KB, named {universe}/{character}-{a..e}.webp. A missing or partial folder is accepted (the app falls back
// to the painted avatars); the full set of 60 is a release condition (ADR 0004 D11), not a build condition.
{
  const dir = join(web, "public/illustrations/avatars-chibi");
  const MAX = 8 * 1024;
  const name = /^(classic|fantasy|cyberpunk)\/(lena|sana|idris|mael)-[a-e]\.webp$/;
  const listAll = (d) =>
    existsSync(d)
      ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? listAll(join(d, e.name)) : [join(d, e.name)]))
      : [];
  /** { width, height, alpha } read from the WebP header (VP8L lossless, VP8X extended or VP8 lossy), or null. */
  const webpInfo = (buf) => {
    if (buf.length < 30 || buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 12) !== "WEBP") return null;
    const kind = buf.toString("latin1", 12, 16);
    if (kind === "VP8L" && buf[20] === 0x2f) {
      const bits = buf.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1, alpha: ((bits >> 28) & 1) === 1 };
    }
    if (kind === "VP8X") {
      return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1, alpha: (buf[20] & 0x10) !== 0 };
    }
    if (kind === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff, alpha: false };
    return null;
  };
  const files = listAll(dir).map((f) => f.slice(dir.length + 1).split("\\").join("/")).sort();
  for (const rel of files) {
    const label = `illustrations/avatars-chibi/${rel}`;
    if (!name.test(rel)) fail(`${label}: unexpected name (expected {classic|fantasy|cyberpunk}/{lena|sana|idris|mael}-{a..e}.webp)`);
    const size = statSync(join(dir, rel)).size;
    if (size > MAX) fail(`${label}: ${size} B exceeds ${MAX} B (8 KB)`);
    const info = webpInfo(readFileSync(join(dir, rel)));
    if (!info) fail(`${label}: not a readable WebP`);
    else {
      if (info.width !== 64 || info.height !== 96) fail(`${label}: ${info.width} x ${info.height}, expected exactly 64 x 96`);
      if (!info.alpha) fail(`${label}: no alpha channel`);
    }
  }
  console.log(`avatars-chibi: ${files.length} of 60 sprites`);
}

if (errors.length) {
  console.error("BUDGET CHECK FAILED:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log("OK: asset budgets");
