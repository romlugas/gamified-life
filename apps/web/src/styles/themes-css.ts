/**
 * Turns docs/design/tokens.json into CSS custom properties (ADR 0001 D7):
 * `color.text-muted` -> `--color-text-muted`, `scene.sky-top` -> `--scene-sky-top`, and so on.
 * `shared.*` goes on :root, each theme on `[data-theme="<name>"]`.
 * Run `npm run themes:generate -w @gamified-life/web` after editing tokens.json.
 */
type Json = string | number | { [key: string]: Json };

export interface Tokens {
  shared: Record<string, Record<string, Json>>;
  themes: Record<string, Record<string, Json>>;
}

function flatten(prefix: string, value: Json, out: string[]): void {
  if (typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key.startsWith("$")) continue;
      flatten(`${prefix}-${key}`, child, out);
    }
    return;
  }
  out.push(`  --${prefix}: ${value};`);
}

function block(selector: string, groups: Record<string, Json>, skip: string[] = []): string {
  const lines: string[] = [];
  for (const [group, value] of Object.entries(groups)) {
    if (group.startsWith("$") || skip.includes(group)) continue;
    flatten(group, value, lines);
  }
  return `${selector} {\n${lines.join("\n")}\n}\n`;
}

export function buildThemesCss(tokens: Tokens): string {
  const parts = [
    "/* Generated from docs/design/tokens.json by scripts/generate-themes.ts. Do not edit. */\n",
    block(":root", tokens.shared),
  ];
  for (const [name, theme] of Object.entries(tokens.themes)) {
    const scheme = String(theme["color-scheme"] ?? "dark");
    parts.push(
      block(`[data-theme="${name}"]`, { ...theme, "color-scheme": scheme }, ["label"]).replace(
        / {2}--color-scheme: (\w+);/,
        "  color-scheme: $1;",
      ),
    );
  }
  return parts.join("\n");
}
