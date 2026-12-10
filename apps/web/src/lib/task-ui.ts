import { DEFAULT_CONFIG, questReward, skillReward, taskReward, type Reward } from "@gamified-life/engine";

/** Pure helpers of the Tasks, Quests and Skills screens (no React, no server import). */

export type TaskStage = "CAPTURE" | "PENDING" | "ADVANCING" | "COMPLETED";
export const TASK_STAGES: readonly TaskStage[] = ["CAPTURE", "PENDING", "ADVANCING", "COMPLETED"];
/** Stages a task can be created in. */
export const TASK_CREATE_STAGES: readonly TaskStage[] = ["CAPTURE", "PENDING", "ADVANCING"];

export type TaskDifficulty = "EASY" | "MEDIUM" | "HARD" | "FOCUS";
export const TASK_DIFFICULTIES: readonly TaskDifficulty[] = ["EASY", "MEDIUM", "HARD", "FOCUS"];

export type GoalStage = "CAPTURE" | "QUEUED" | "ADVANCING" | "COMPLETED";
/** Tab order of the Quests and Skills screens. */
export const GOAL_TABS: readonly GoalStage[] = ["ADVANCING", "QUEUED", "CAPTURE", "COMPLETED"];
export const GOAL_CREATE_STAGES: readonly GoalStage[] = ["CAPTURE", "QUEUED", "ADVANCING"];
export const GOAL_STAGES: readonly GoalStage[] = ["CAPTURE", "QUEUED", "ADVANCING", "COMPLETED"];

export type GoalKind = "quest" | "skill";

export function taskDifficultyPct(difficulty: TaskDifficulty): number {
  return DEFAULT_CONFIG.taskDifficultyPct[difficulty];
}

/** Reward previews, computed with the pure engine functions and the default settings. */
export function previewTask(difficulty: TaskDifficulty, taskExp: number): Reward {
  return taskReward({ difficulty, taskExp }, DEFAULT_CONFIG);
}
export function previewGoal(kind: GoalKind, difficulty: "EASY" | "NORMAL" | "HARD" | "GOD_MODE", exp: number): Reward {
  return kind === "quest"
    ? questReward({ difficulty, questExp: exp }, DEFAULT_CONFIG)
    : skillReward({ difficulty, skillExp: exp }, DEFAULT_CONFIG);
}
export function defaultGoalExp(kind: GoalKind): number {
  return kind === "quest" ? DEFAULT_CONFIG.defaults.questExp : DEFAULT_CONFIG.defaults.skillExp;
}
export const DEFAULT_TASK_EXP: number = DEFAULT_CONFIG.defaults.taskExp;

/** `YYYY-MM-DD` of a stored due date or deadline (stored at 00:00 UTC). */
export function dueDay(iso: string | null): string | null {
  return iso ? iso.slice(0, 10) : null;
}

/** Whole days from `from` to `to` (both `YYYY-MM-DD`): positive when `to` is later. */
export function dayDiff(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000);
}

export type DueGroup = "overdue" | "today" | "tomorrow" | "week" | "later" | "none" | "done";
export const DUE_GROUPS: readonly DueGroup[] = ["overdue", "today", "tomorrow", "week", "later", "none", "done"];

/** Where a task goes in the grouped list. Completed tasks are their own group. */
export function dueGroup(task: { due: string | null; stage: string }, today: string): DueGroup {
  if (task.stage === "COMPLETED") return "done";
  const day = dueDay(task.due);
  if (!day) return "none";
  const diff = dayDiff(today, day);
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff <= 6) return "week";
  return "later";
}

/** Days past the due date (0 when not overdue or completed). Visual only: it never changes a reward. */
export function overdueDays(item: { due?: string | null; deadline?: string | null; stage: string }, today: string): number {
  if (item.stage === "COMPLETED") return 0;
  const day = dueDay(item.due ?? item.deadline ?? null);
  if (!day) return 0;
  return Math.max(0, dayDiff(day, today));
}

/** Due date ascending (no date last), then oldest first. */
export function sortTasks<T extends { due: string | null; createdAt: string; title: string }>(tasks: readonly T[]): T[] {
  return [...tasks].sort((a, b) => {
    const da = dueDay(a.due);
    const db = dueDay(b.due);
    if (da !== db) {
      if (!da) return 1;
      if (!db) return -1;
      return da < db ? -1 : 1;
    }
    return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : a.title.localeCompare(b.title, "fr");
  });
}

/** Percent 0..100 of a goal's progress (floor, so 99.9 % never reads as done). */
export function progressPercent(progress: number): number {
  return Math.max(0, Math.min(100, Math.floor(progress * 100)));
}

/** Whether a completed task still shows in the board's "Terminée" column (last 7 days). */
export function isRecent(completedAt: string | null, now: Date, days = 7): boolean {
  if (!completedAt) return false;
  return now.getTime() - new Date(completedAt).getTime() <= days * 86_400_000;
}

/** New order of ids after moving the item at `index` by `delta` (-1 up, +1 down). Null when it cannot move. */
export function moveId(ids: readonly string[], index: number, delta: -1 | 1): string[] | null {
  const target = index + delta;
  if (index < 0 || index >= ids.length || target < 0 || target >= ids.length) return null;
  const next = [...ids];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
