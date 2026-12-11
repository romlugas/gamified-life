import { describe, expect, it } from "vitest";
import { shortenMiddle } from "./format";

describe("shortenMiddle", () => {
  it("keeps short names unchanged", () => {
    expect(shortenMiddle("Santé", 26)).toBe("Santé");
  });
  it("keeps the distinguishing end of long names within the limit", () => {
    const names = Array.from({ length: 8 }, (_, i) => `Persistance QA — Entraînement et récupération longue 0${i + 1}`);
    const short = names.map((n) => shortenMiddle(n, 26));
    expect(new Set(short).size).toBe(8);
    for (const s of short) expect(Array.from(s).length).toBeLessThanOrEqual(26);
    expect(short[0]).toMatch(/…/);
    expect(short[7]).toMatch(/08$/);
  });
});
