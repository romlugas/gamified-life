import { describe, expect, it } from "vitest";
import { splitObjectives, tasksWithoutQuest } from "./journal-ui";

const task = (id: string, stage: string, questId: string | null = "q") => ({ id, stage, questId });

describe("splitObjectives", () => {
  const tasks = [task("1", "COMPLETED"), task("2", "COMPLETED"), ...[3, 4, 5, 6, 7, 8].map((n) => task(String(n), "ADVANCING"))];

  it("shows the first 4 not-done tasks and counts the rest", () => {
    const { shown, hidden } = splitObjectives(tasks, false);
    expect(shown.map((t) => t.id)).toEqual(["3", "4", "5", "6"]);
    expect(hidden).toBe(4);
  });

  it("shows everything once expanded", () => {
    const { shown, hidden } = splitObjectives(tasks, true);
    expect(shown).toHaveLength(8);
    expect(hidden).toBe(0);
  });

  it("has nothing hidden when few tasks", () => {
    expect(splitObjectives([task("1", "ADVANCING")], false)).toEqual({ shown: [task("1", "ADVANCING")], hidden: 0 });
    expect(splitObjectives([], false)).toEqual({ shown: [], hidden: 0 });
  });
});

describe("tasksWithoutQuest", () => {
  it("keeps open tasks without a quest only", () => {
    const list = [task("a", "ADVANCING", null), task("b", "ADVANCING", "q"), task("c", "COMPLETED", null), task("d", "PLANNED", null)];
    expect(tasksWithoutQuest(list).map((t) => t.id)).toEqual(["a", "d"]);
  });
});
