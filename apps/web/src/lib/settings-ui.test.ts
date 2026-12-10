import { describe, expect, it } from "vitest";
import { rowsToRanks, validateRankRows } from "./settings-ui";

const rows = (levels: string[]) => levels.map((minLevel, i) => ({ tier: i + 1, name: `R${i + 1}`, minLevel }));

describe("settings-ui rank rows", () => {
  it("accepts strictly increasing levels and ignores the tier 1 field", () => {
    expect(validateRankRows(rows(["", "5", "10", "15"]))).toEqual({});
  });

  it("flags a level that does not exceed the previous one", () => {
    expect(validateRankRows(rows(["1", "5", "5", "9"]))).toEqual({ 3: { minLevel: { above: 5 } } });
  });

  it("flags a non-numeric level and a missing name", () => {
    const errors = validateRankRows([
      { tier: 1, name: "A", minLevel: "1" },
      { tier: 2, name: " ", minLevel: "abc" },
    ]);
    expect(errors).toEqual({ 2: { name: "required", minLevel: "invalid" } });
  });

  it("builds the payload with tier 1 fixed at level 1", () => {
    expect(rowsToRanks([{ tier: 1, name: " Novice ", minLevel: "" }, { tier: 2, name: "B", minLevel: " 5 " }])).toEqual([
      { tier: 1, name: "Novice", minLevel: 1 },
      { tier: 2, name: "B", minLevel: 5 },
    ]);
  });
});
