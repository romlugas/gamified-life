import { describe, expect, it } from "vitest";
import { dayDiff, dueGroup, isRecent, moveId, overdueDays, previewGoal, previewTask, progressPercent, sortTasks } from "./task-ui";

describe("task-ui", () => {
  it("computes day differences across a month end", () => {
    expect(dayDiff("2026-12-30", "2027-01-02")).toBe(3);
    expect(dayDiff("2026-12-10", "2026-12-08")).toBe(-2);
  });

  it("groups tasks by due date", () => {
    const today = "2026-12-10";
    const g = (due: string | null, stage = "PENDING") => dueGroup({ due: due && `${due}T00:00:00.000Z`, stage }, today);
    expect(g("2026-12-09")).toBe("overdue");
    expect(g("2026-12-10")).toBe("today");
    expect(g("2026-12-11")).toBe("tomorrow");
    expect(g("2026-12-16")).toBe("week");
    expect(g("2026-12-17")).toBe("later");
    expect(g(null)).toBe("none");
    expect(g("2026-12-01", "COMPLETED")).toBe("done");
  });

  it("counts overdue days only for open items", () => {
    expect(overdueDays({ due: "2026-12-08T00:00:00.000Z", stage: "ADVANCING" }, "2026-12-10")).toBe(2);
    expect(overdueDays({ deadline: "2026-12-08T00:00:00.000Z", stage: "COMPLETED" }, "2026-12-10")).toBe(0);
    expect(overdueDays({ due: null, stage: "CAPTURE" }, "2026-12-10")).toBe(0);
  });

  it("sorts by due date, undated last", () => {
    const rows = [
      { title: "c", due: null, createdAt: "1" },
      { title: "b", due: "2026-12-12T00:00:00.000Z", createdAt: "2" },
      { title: "a", due: "2026-12-11T00:00:00.000Z", createdAt: "3" },
    ];
    expect(sortTasks(rows).map((r) => r.title)).toEqual(["a", "b", "c"]);
  });

  it("previews rewards with the engine defaults", () => {
    expect(previewTask("MEDIUM", 100).exp).toBe(100);
    expect(previewTask("HARD", 100).exp).toBeGreaterThan(100);
    expect(previewGoal("quest", "NORMAL", 500).exp).toBe(500);
    expect(previewGoal("skill", "NORMAL", 1000).exp).toBe(1000);
  });

  it("floors progress and keeps it in range", () => {
    expect(progressPercent(0.5)).toBe(50);
    expect(progressPercent(0.999)).toBe(99);
    expect(progressPercent(2)).toBe(100);
    expect(progressPercent(-1)).toBe(0);
  });

  it("detects recent completions", () => {
    const now = new Date("2026-12-10T12:00:00Z");
    expect(isRecent("2026-12-04T12:00:00Z", now)).toBe(true);
    expect(isRecent("2026-12-01T12:00:00Z", now)).toBe(false);
    expect(isRecent(null, now)).toBe(false);
  });

  it("moves an id up or down", () => {
    expect(moveId(["a", "b", "c"], 1, -1)).toEqual(["b", "a", "c"]);
    expect(moveId(["a", "b", "c"], 2, 1)).toBeNull();
    expect(moveId(["a", "b", "c"], 0, -1)).toBeNull();
  });
});
