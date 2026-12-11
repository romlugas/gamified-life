/** Pure helpers of the quest journal (rpg-screens.md section 4). */

/** Number of not-done objectives shown before « Tout afficher ». */
export const OBJECTIVES_SHOWN = 4;

interface TaskLike {
  stage: string;
}

/**
 * The objectives (linked tasks) of a quest entry: the first 4 not-done ones, then a « Tout afficher »
 * for the rest. Done ones are only listed when expanded. `hidden` is how many tasks the button reveals.
 */
export function splitObjectives<T extends TaskLike>(tasks: readonly T[], expanded: boolean): { shown: T[]; hidden: number } {
  if (expanded) return { shown: [...tasks], hidden: 0 };
  const open = tasks.filter((task) => task.stage !== "COMPLETED");
  const shown = open.slice(0, OBJECTIVES_SHOWN);
  return { shown, hidden: tasks.length - shown.length };
}

/** « Tâches hors quête »: not linked to any quest and not completed. */
export function tasksWithoutQuest<T extends TaskLike & { questId: string | null }>(tasks: readonly T[]): T[] {
  return tasks.filter((task) => !task.questId && task.stage !== "COMPLETED");
}
