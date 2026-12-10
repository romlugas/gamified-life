import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { THEMES } from "@/lib/themes";
import { buildThemesCss, type Tokens } from "./themes-css";

const tokens = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../../../../docs/design/tokens.json"), "utf8"),
) as Tokens;

describe("themes.generated.css", () => {
  it("is up to date with docs/design/tokens.json (run npm run themes:generate)", () => {
    const committed = fs.readFileSync(path.join(__dirname, "themes.generated.css"), "utf8");
    expect(committed).toBe(buildThemesCss(tokens));
  });

  it("defines the four themes with the same variables", () => {
    expect(Object.keys(tokens.themes)).toEqual([...THEMES]);
    const css = buildThemesCss(tokens);
    const counts = THEMES.map((name) => {
      const block = css.split(`[data-theme="${name}"] {`)[1].split("}")[0];
      return block.split("\n").filter((line) => line.includes("--")).length;
    });
    expect(new Set(counts).size).toBe(1);
    expect(css).toContain("--color-text-muted:");
    expect(css).toContain("--scene-sky-top:");
  });
});
