// Illustration export: PNG masters -> WebP files for apps/web/public/illustrations/ (ROM-228).
// Spec: docs/design/illustration-direction.md §9. ADR 0003 D6 (paths), D7 (budget), D8 (masters outside the repo).
//
// Batch:  node export.mjs <masters-dir> <out-dir>
//         reads <masters-dir>/avatars/{universe}/{character}-{a..e}.png and <masters-dir>/scenes/{universe}/{scene}.png,
//         writes the same paths with .webp under <out-dir>, prints a report, exits 1 on a bad name or a budget overflow.
// Single: node export.mjs --kind avatar|scene <in.png> <out.webp>
//
// Same input + same sharp version = same output (no randomness, no dates in the files; metadata is stripped).
import { mkdirSync, readdirSync, existsSync, statSync, writeFileSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import sharp from "sharp";

export const UNIVERSES = ["classic", "fantasy", "cyberpunk"];
export const CHARACTERS = ["lena", "sana", "idris", "mael"];
export const APPEARANCES = ["a", "b", "c", "d", "e"];
export const SCENES = ["hub", "map", "merchant"];

const KB = 1024;
const SPEC = {
  // Avatar: 2:3 portrait, full body. Figure normalised to a common scale and feet line.
  avatar: { width: 768, height: 1152, maxBytes: 150 * KB, qualities: [82, 76, 70, 64, 58] },
  // Scene: 16:9 backdrop, opaque, cover-cropped from the centre.
  scene: { width: 1536, height: 864, maxBytes: 300 * KB, qualities: [78, 72, 66, 60, 55] },
};
const TOTAL_MAX = 15 * 1024 * KB;
// Common avatar framing (fractions of the canvas): figure height, max figure width, feet line.
const FRAME = { figureHeight: 0.9, figureWidth: 0.92, feetLine: 0.96 };

async function avatarPipeline(input) {
  const { width, height } = SPEC.avatar;
  const src = sharp(input).ensureAlpha();
  const corner = await src.clone().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
  const transparent = corner[3] < 255;
  // Trim the empty border (transparent pixels, or the flat background colour of an opaque master).
  const { data, info } = await src.clone().trim({ threshold: 12 }).png().toBuffer({ resolveWithObject: true });
  const scale = Math.min((height * FRAME.figureHeight) / info.height, (width * FRAME.figureWidth) / info.width);
  const w = Math.round(info.width * scale);
  const h = Math.round(info.height * scale);
  const figure = await sharp(data).resize(w, h, { kernel: "lanczos3" }).png().toBuffer();
  const background = transparent
    ? { r: 0, g: 0, b: 0, alpha: 0 }
    : { r: corner[0], g: corner[1], b: corner[2], alpha: 1 };
  const top = Math.round(height * FRAME.feetLine) - h;
  const left = Math.round((width - w) / 2);
  return sharp({ create: { width, height, channels: 4, background } }).composite([{ input: figure, top, left }]);
}

function scenePipeline(input) {
  const { width, height } = SPEC.scene;
  return sharp(input).resize(width, height, { fit: "cover", position: "centre", kernel: "lanczos3" }).removeAlpha();
}

// Encode at the highest quality of the ladder that fits the budget.
export async function exportOne(kind, input, output) {
  const spec = SPEC[kind];
  if (!spec) throw new Error(`unknown kind "${kind}" (avatar or scene)`);
  const base = kind === "avatar" ? await avatarPipeline(input) : scenePipeline(input);
  const raw = await base.png().toBuffer();
  let buf;
  let quality;
  for (quality of spec.qualities) {
    buf = await sharp(raw).webp({ quality, alphaQuality: 90, effort: 6, smartSubsample: true }).toBuffer();
    if (buf.length <= spec.maxBytes) break;
  }
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, buf);
  return { output, bytes: buf.length, quality, over: buf.length > spec.maxBytes, maxBytes: spec.maxBytes };
}

function expectedName(kind, file) {
  const stem = basename(file, ".png");
  if (kind === "scene") return SCENES.includes(stem);
  const [character, appearance, ...rest] = stem.split("-");
  return rest.length === 0 && CHARACTERS.includes(character) && APPEARANCES.includes(appearance);
}

async function batch(mastersDir, outDir) {
  const rows = [];
  const errors = [];
  for (const [folder, kind] of [["avatars", "avatar"], ["scenes", "scene"]]) {
    for (const universe of UNIVERSES) {
      const dir = join(mastersDir, folder, universe);
      if (!existsSync(dir)) continue;
      for (const file of readdirSync(dir).filter((n) => n.endsWith(".png")).sort()) {
        if (!expectedName(kind, file)) {
          errors.push(`${folder}/${universe}/${file}: name not allowed (see illustration-direction.md §9)`);
          continue;
        }
        const out = join(outDir, folder, universe, basename(file, ".png") + ".webp");
        const r = await exportOne(kind, join(dir, file), out);
        rows.push({ path: `${folder}/${universe}/${basename(out)}`, ...r });
        if (r.over) errors.push(`${folder}/${universe}/${basename(out)}: ${r.bytes} B > ${r.maxBytes} B at q${r.quality}`);
      }
    }
  }
  let total = 0;
  for (const r of rows) {
    total += r.bytes;
    console.log(`${r.path.padEnd(40)} ${(r.bytes / KB).toFixed(1).padStart(7)} KB  q${r.quality}`);
  }
  // Total of everything already in the output folder (files exported earlier count too).
  const walk = (d) =>
    existsSync(d)
      ? readdirSync(d, { withFileTypes: true }).flatMap((e) =>
          e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith(".webp") ? [statSync(join(d, e.name)).size] : [],
        )
      : [];
  const folderTotal = walk(outDir).reduce((a, b) => a + b, 0);
  console.log(`exported ${rows.length} files, ${(total / KB).toFixed(1)} KB; output folder total ${(folderTotal / KB / 1024).toFixed(2)} MB (budget 15 MB)`);
  if (folderTotal > TOTAL_MAX) errors.push(`output folder total ${folderTotal} B > ${TOTAL_MAX} B`);
  for (const e of errors) console.error(`ERROR ${e}`);
  return errors.length ? 1 : 0;
}

async function main(argv) {
  if (argv[0] === "--kind" && argv.length === 4) {
    const r = await exportOne(argv[1], argv[2], argv[3]);
    console.log(`${r.output}: ${r.bytes} B (${(r.bytes / KB).toFixed(1)} KB) at q${r.quality}${r.over ? "  OVER BUDGET" : ""}`);
    return r.over ? 1 : 0;
  }
  if (argv.length === 2 && !argv[0].startsWith("--")) return batch(argv[0], argv[1]);
  console.error("usage: node export.mjs <masters-dir> <out-dir>\n       node export.mjs --kind avatar|scene <in.png> <out.webp>");
  return 2;
}

process.exitCode = await main(process.argv.slice(2));
