#!/usr/bin/env bash
# Encode a finished, native-size chibi PNG without altering its RGBA pixels.
set -euo pipefail

if [[ $# != 2 || $1 != *.png || $2 != *.webp ]]; then
  echo "Usage: bash export-chibi.sh <input.png> <output.webp>" >&2
  exit 2
fi

input=$1
output=$2
node --input-type=module - "$(dirname "${BASH_SOURCE[0]}")" "$input" <<'JS'
import { resolve } from "node:path";
import { createRequire } from "node:module";

const [directory, input] = process.argv.slice(2);
const require = createRequire(resolve(directory, "package.json"));
const sharp = require("sharp");
const image = sharp(input);
const { format, width, height, hasAlpha } = await image.metadata();
if (format !== "png" || width !== 64 || height !== 96 || !hasAlpha) {
  throw new Error("Expected a 64 × 96 PNG with alpha");
}
const rgba = await image.ensureAlpha().raw().toBuffer();
const colors = new Set();
let lastOpaqueRow = -1;
let hasTransparentPixel = false;
for (let offset = 0; offset < rgba.length; offset += 4) {
  const alpha = rgba[offset + 3];
  if (alpha === 0) {
    hasTransparentPixel = true;
    continue;
  }
  if (alpha !== 255) throw new Error("Expected binary alpha");
  colors.add(rgba.readUInt32BE(offset));
  lastOpaqueRow = Math.floor(offset / (width * 4));
}
if (!hasTransparentPixel || lastOpaqueRow !== 92 || colors.size > 20) {
  throw new Error("Expected transparency, feet at y = 92, and at most 20 opaque colors");
}
JS

mkdir -p -- "$(dirname -- "$output")"
temporary_output=$(mktemp -- "${output}.XXXXXX")
trap 'rm -f -- "$temporary_output"' EXIT
cwebp -quiet -lossless -exact "$input" -o "$temporary_output"
bytes=$(wc -c < "$temporary_output")
if (( bytes > 8192 )); then
  echo "Chibi exceeds the 8 KiB budget ($bytes bytes)" >&2
  exit 1
fi
chmod 644 "$temporary_output"
mv -- "$temporary_output" "$output"
echo "$output ($bytes bytes)"
