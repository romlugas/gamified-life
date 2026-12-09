"""Generate docs/design/img/theme-swatches.svg from docs/design/tokens.json.

Usage: python3 -I make_swatches.py <tokens.json> <out.svg>
"""
import json
import sys
from html import escape

data = json.load(open(sys.argv[1], encoding="utf-8"))
themes = data["themes"]

UI_KEYS = ["bg", "surface", "surface-raised", "text", "text-muted", "accent", "accent-text",
           "focus-ring", "exp-fill", "gold", "flame", "success", "warning", "danger", "info",
           "diff-easy", "diff-normal", "diff-hard", "diff-god", "diff-focus", "locked"]
SCENE_KEYS = ["sky-top", "sky-bottom", "fog", "ground", "ground-edge", "crystal-glow",
              "crystal-core", "gold", "flame", "flame-core", "burst", "stall-locked", "avatar-trim"]

SW = 34
COL_W = 300
ROW_H = 18
head = 150
rows = max(len(UI_KEYS), len(SCENE_KEYS))
width = COL_W * len(themes) + 20
height = head + rows * ROW_H + 40

out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
       f'viewBox="0 0 {width} {height}" font-family="Inter, system-ui, sans-serif" font-size="11">',
       f'<title>Gamified Life theme swatches (generated from tokens.json)</title>',
       f'<rect width="{width}" height="{height}" fill="#FFFFFF"/>']

for i, (name, t) in enumerate(themes.items()):
    c, s = t["color"], t["scene"]
    x = 10 + i * COL_W
    # Preview card
    out.append(f'<rect x="{x}" y="10" width="{COL_W - 10}" height="{head - 20}" rx="8" fill="{c["bg"]}" stroke="#999" stroke-width="0.5"/>')
    out.append(f'<text x="{x + 12}" y="34" font-size="16" font-weight="700" fill="{c["text"]}">{escape(t["label"])} ({escape(name)})</text>')
    out.append(f'<rect x="{x + 12}" y="44" width="{COL_W - 34}" height="70" rx="6" fill="{c["surface"]}" stroke="{c["border"]}"/>')
    out.append(f'<text x="{x + 22}" y="62" font-size="12" fill="{c["text"]}">Niv. 24 · Vétéran</text>')
    out.append(f'<text x="{x + 22}" y="78" font-size="11" fill="{c["text-muted"]}">1 646 / 2 939 EXP</text>')
    out.append(f'<rect x="{x + 22}" y="84" width="150" height="8" rx="4" fill="{c["exp-track"]}"/>')
    out.append(f'<rect x="{x + 22}" y="84" width="84" height="8" rx="4" fill="{c["exp-fill"]}"/>')
    out.append(f'<text x="{x + 22}" y="107" font-size="11" fill="{c["gold"]}">● 1 840 Or</text>')
    out.append(f'<text x="{x + 100}" y="107" font-size="11" fill="{c["flame"]}">▲ 12 j</text>')
    out.append(f'<rect x="{x + 182}" y="92" width="80" height="20" rx="5" fill="{c["accent"]}"/>')
    out.append(f'<text x="{x + 222}" y="106" font-size="11" text-anchor="middle" font-weight="600" fill="{c["text-on-accent"]}">Valider</text>')
    # Column headers
    y0 = head + 4
    out.append(f'<text x="{x}" y="{y0}" font-weight="700" fill="#222">color.*</text>')
    out.append(f'<text x="{x + 150}" y="{y0}" font-weight="700" fill="#222">scene.*</text>')
    for j, k in enumerate(UI_KEYS):
        y = y0 + 8 + j * ROW_H
        out.append(f'<rect x="{x}" y="{y}" width="{SW}" height="{ROW_H - 4}" rx="2" fill="{c[k]}" stroke="#888" stroke-width="0.5"/>')
        out.append(f'<text x="{x + SW + 4}" y="{y + 11}" fill="#222">{k}</text>')
    for j, k in enumerate(SCENE_KEYS):
        y = y0 + 8 + j * ROW_H
        out.append(f'<rect x="{x + 150}" y="{y}" width="{SW}" height="{ROW_H - 4}" rx="2" fill="{s[k]}" stroke="#888" stroke-width="0.5"/>')
        out.append(f'<text x="{x + 150 + SW + 4}" y="{y + 11}" fill="#222">{k}</text>')

out.append("</svg>")
open(sys.argv[2], "w", encoding="utf-8").write("\n".join(out) + "\n")
