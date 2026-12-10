import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// ROM-211: a grid track sized "auto" grows to the max-content of a child with
// overflow-x: auto (e.g. .area-strip) and pushes the page wider than the
// viewport on phones. Page-level grids must use minmax(0, 1fr) tracks and flex
// children must be allowed to shrink.
const read = (f: string) => readFileSync(join(__dirname, f), "utf8");
const rule = (css: string, selector: string) => {
  const m = css.match(new RegExp(`^${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`, "m"));
  return m ? m[1] : "";
};

describe("mobile horizontal overflow guards (ROM-211)", () => {
  it("keeps .page a single shrinkable column", () => {
    expect(rule(read("globals.css"), ".page")).toContain("grid-template-columns: minmax(0, 1fr)");
  });
  it("lets the shell main area and content shrink", () => {
    const shell = read("shell.css");
    expect(rule(shell, ".shell__main")).toContain("min-width: 0");
    expect(rule(shell, ".shell__content")).toContain("min-width: 0");
  });
  it("keeps .dashboard__top shrinkable on phone and desktop", () => {
    const css = read("screens.css");
    expect(rule(css, ".dashboard__top")).toContain("grid-template-columns: minmax(0, 1fr)");
    expect(css).toContain("minmax(300px, 380px) minmax(0, 1fr)");
  });
});
