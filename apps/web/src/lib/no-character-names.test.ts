import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// The four characters have no names in the app (ROM-259). The lowercase ids (lena, sana, ...) are
// stored in the database and stay; only the capitalised names are banned, as whole words.
const NAME = /\b(Léna|Lena|Sana|Idris|Maël|Mael)\b/;
const SRC = join(__dirname, "..");
const SELF = relative(SRC, __filename);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? files(full) : /\.(tsx?|css|json)$/.test(entry) ? [full] : [];
  });
}

describe("character names", () => {
  it("do not appear anywhere in apps/web/src", () => {
    const hits = files(SRC)
      .filter((f) => relative(SRC, f) !== SELF)
      .flatMap((f) => readFileSync(f, "utf8").split("\n").flatMap((line, i) => (NAME.test(line) ? [`${relative(SRC, f)}:${i + 1}`] : [])));
    expect(hits).toEqual([]);
  });
});
