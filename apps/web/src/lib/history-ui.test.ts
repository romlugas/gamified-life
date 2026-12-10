import { describe, expect, it } from "vitest";
import { activeFilterCount, buildQuery, DEFAULT_FILTERS, periodFrom, shiftDay, undoableRowIds } from "./history-ui";

describe("history-ui", () => {
  it("shifts game days across month and year ends", () => {
    expect(shiftDay("2026-12-09", -29)).toBe("2026-11-10");
    expect(shiftDay("2027-01-02", -6)).toBe("2026-12-27");
    expect(shiftDay("2024-03-01", -1)).toBe("2024-02-29");
  });

  it("includes today in the period", () => {
    expect(periodFrom("7d", "2026-12-09")).toBe("2026-12-03");
    expect(periodFrom("30d", "2026-12-09")).toBe("2026-11-10");
    expect(periodFrom("all", "2026-12-09")).toBeUndefined();
  });

  it("builds the server query from the filters", () => {
    expect(buildQuery(DEFAULT_FILTERS, "2026-12-09")).toEqual({ limit: 30, from: "2026-11-10" });
    expect(
      buildQuery({ source: "MARKET", lifeAreaId: "a1", period: "all", direction: "SPEND" }, "2026-12-09", "c9"),
    ).toEqual({ limit: 30, cursor: "c9", source: "MARKET", lifeAreaId: "a1", direction: "SPEND" });
  });

  it("counts the filters that differ from the defaults", () => {
    expect(activeFilterCount(DEFAULT_FILTERS)).toBe(0);
    expect(activeFilterCount({ ...DEFAULT_FILTERS, source: "TASK", period: "all" })).toBe(2);
  });

  it("offers undo only on the latest unreversed habit row of today", () => {
    const row = (id: string, over: object = {}) => ({
      id, source: "HABIT", sourceId: "h1", gameDay: "2026-12-09", reversed: false, reversalOfId: null, ...over,
    });
    const ids = undoableRowIds(
      [row("r3"), row("r2"), row("old", { gameDay: "2026-12-08" }), row("t", { source: "TASK" })],
      "2026-12-09",
    );
    expect([...ids]).toEqual(["r3"]);
    // The latest row is already reversed: nothing to undo for that habit.
    expect(undoableRowIds([row("r3", { reversed: true }), row("r2")], "2026-12-09").size).toBe(0);
    // A reversal row never offers undo.
    expect(undoableRowIds([row("rev", { reversalOfId: "r1" })], "2026-12-09").size).toBe(0);
  });
});
