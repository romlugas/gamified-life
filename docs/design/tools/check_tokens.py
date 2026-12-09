"""Validate docs/design/tokens.json: same keys in every theme, WCAG contrast.

Usage: python3 -I check_tokens.py <tokens.json> [--md]
"""
import json
import sys

path = sys.argv[1]
md = "--md" in sys.argv
data = json.load(open(path, encoding="utf-8"))
themes = data["themes"]


def flat(d, prefix=""):
    out = {}
    for k, v in d.items():
        if isinstance(v, dict):
            out.update(flat(v, prefix + k + "."))
        else:
            out[prefix + k] = v
    return out


ref_name = next(iter(themes))
ref = set(flat(themes[ref_name]))
ok = True
for name, t in themes.items():
    keys = set(flat(t))
    if keys != ref:
        ok = False
        print(f"KEY MISMATCH {name}: missing {sorted(ref - keys)} extra {sorted(keys - ref)}")


def lum(hexc):
    h = hexc.lstrip("#")
    rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


TEXT = 4.5
UI = 3.0
pairs = [
    ("text", "bg", TEXT), ("text", "surface", TEXT), ("text", "surface-raised", TEXT),
    ("text", "surface-sunken", TEXT), ("text", "accent-soft", TEXT),
    ("text-muted", "bg", TEXT), ("text-muted", "surface", TEXT), ("text-muted", "surface-raised", TEXT),
    ("text-on-accent", "accent", TEXT), ("text-on-accent", "accent-hover", TEXT),
    ("accent-text", "bg", TEXT), ("accent-text", "surface", TEXT), ("accent-text", "accent-soft", TEXT),
    ("success", "surface", TEXT), ("success", "success-soft", TEXT),
    ("warning", "surface", TEXT), ("warning", "warning-soft", TEXT),
    ("danger", "surface", TEXT), ("danger", "danger-soft", TEXT),
    ("info", "surface", TEXT), ("info", "info-soft", TEXT),
    ("text", "success-soft", TEXT), ("text", "warning-soft", TEXT),
    ("text", "danger-soft", TEXT), ("text", "info-soft", TEXT),
    ("exp", "surface", TEXT), ("exp", "bg", TEXT),
    ("gold", "surface", TEXT), ("gold", "bg", TEXT), ("flame", "surface", TEXT),
    ("locked", "surface", TEXT), ("locked", "locked-surface", TEXT),
    ("diff-easy", "surface", TEXT), ("diff-normal", "surface", TEXT), ("diff-hard", "surface", TEXT),
    ("diff-god", "surface", TEXT), ("diff-focus", "surface", TEXT),
    ("stage-capture", "surface", TEXT), ("stage-pending", "surface", TEXT),
    ("stage-advancing", "surface", TEXT), ("stage-completed", "surface", TEXT),
    ("focus-ring", "bg", UI), ("focus-ring", "surface", UI),
    ("border-strong", "surface", UI), ("exp-fill", "exp-track", UI), ("accent", "surface", UI),
]

rows = []
worst = {}
for name, t in themes.items():
    c = t["color"]
    for fg, bg, need in pairs:
        r = ratio(c[fg], c[bg])
        rows.append((name, fg, bg, r, need))
        if r < need:
            ok = False
            print(f"FAIL {name}: {fg} {c[fg]} on {bg} {c[bg]} = {r:.2f} (< {need})")
        key = (fg, bg)
        worst[key] = min(worst.get(key, 99), r)
    for pname, pc in data["shared"]["area-palette"].items():
        if pname.startswith("$"):
            continue
        r = ratio(pc, c["bg"])
        if r < UI:
            ok = False
            print(f"FAIL {name}: area-palette {pname} {pc} on bg = {r:.2f}")

if md:
    names = list(themes)
    print("| Foreground | Background | Min. | " + " | ".join(n.capitalize() for n in names) + " |")
    print("|---|---|---|" + "---|" * len(names))
    for fg, bg, need in pairs:
        vals = []
        for n in names:
            c = themes[n]["color"]
            vals.append(f"{ratio(c[fg], c[bg]):.1f}")
        print(f"| `{fg}` | `{bg}` | {need:g} | " + " | ".join(vals) + " |")
    print()
    print("| Area preset | " + " | ".join(n.capitalize() for n in names) + " |")
    print("|---|" + "---|" * len(names))
    for pname, pc in data["shared"]["area-palette"].items():
        if pname.startswith("$"):
            continue
        print(f"| `{pname}` {pc} | " + " | ".join(f"{ratio(pc, themes[n]['color']['bg']):.1f}" for n in names) + " |")

print("OK" if ok else "FAILED", file=sys.stderr)
sys.exit(0 if ok else 1)
