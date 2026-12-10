import { DEFAULT_CONFIG, gameDay, habitReward, yesterday, type Reward } from "@gamified-life/engine";

/** Pure helpers shared by the M2 screens (no React, no server import: testable and client-safe). */

/** The 8 Life Area presets (design-system section 3, same values as `--area-palette-*`). */
export const AREA_COLORS = [
  { value: "#7C6CF0", name: "violet" },
  { value: "#3B82F6", name: "blue" },
  { value: "#0E8A89", name: "teal" },
  { value: "#1A8C4C", name: "green" },
  { value: "#B87306", name: "amber" },
  { value: "#CF5A1C", name: "orange" },
  { value: "#E0457B", name: "rose" },
  { value: "#7A8599", name: "slate" },
] as const;
export const DEFAULT_COLOR: string = AREA_COLORS[0].value;

export type Difficulty = "EASY" | "NORMAL" | "HARD" | "GOD_MODE";
export const DIFFICULTIES: readonly Difficulty[] = ["EASY", "NORMAL", "HARD", "GOD_MODE"];

/** Difficulty multiplier as a percentage (engine config), for the "×1,5" label. */
export function difficultyPct(difficulty: Difficulty): number {
  return DEFAULT_CONFIG.actionDifficultyPct[difficulty];
}

export const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/** Parses an integer typed in a form field. Spaces (also no-break) are ignored. Null when invalid. */
export function parseAmount(text: string, max: number): number | null {
  const cleaned = text.replace(/\s/g, "");
  if (!/^\d+$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isSafeInteger(value) && value <= max ? value : null;
}

export interface HabitPreview {
  first: Reward;
  /** Reward at the maximum streak bonus. */
  max: Reward;
  maxStreak: number;
}

/** Reward preview of the habit form, computed with the pure engine functions (screens.md section 13). */
export function previewHabit(difficulty: Difficulty, habitExp: number, habitGold: number): HabitPreview {
  const maxStreak = DEFAULT_CONFIG.habitStreak.maxSteps + 1;
  const at = (streak: number) =>
    habitReward({ difficulty, habitExp, habitGold, streak, firstOfDay: true }, DEFAULT_CONFIG);
  return { first: at(1), max: at(maxStreak), maxStreak };
}

export interface DayGroup<T> {
  day: string;
  items: T[];
}

/** Groups items (already sorted newest first) by game day, keeping the order. */
export function groupByGameDay<T extends { createdAt: string }>(
  items: readonly T[],
  timeZone: string,
  dayStartHour: number,
): DayGroup<T>[] {
  const groups: DayGroup<T>[] = [];
  for (const item of items) {
    const day = gameDay(new Date(item.createdAt), timeZone, dayStartHour);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
}

/** `today`, `yesterday` or `other` for the group headings. */
export function dayRelation(day: string, today: string): "today" | "yesterday" | "other" {
  if (day === today) return "today";
  if (day === yesterday(today)) return "yesterday";
  return "other";
}

/** `YYYY-MM-DD` to a local-midnight Date (only used to format the date). */
export function dayToDate(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

/** Sort for habit lists: not done first, then the area display order, then the name. */
export function sortHabits<H extends { lifeAreaId: string | null; canExecute: boolean; doneCountToday: number; name: string }>(
  habits: readonly H[],
  areaOrder: readonly string[],
): H[] {
  const rank = (h: H) => {
    const index = h.lifeAreaId ? areaOrder.indexOf(h.lifeAreaId) : -1;
    return index === -1 ? areaOrder.length : index;
  };
  return [...habits].sort(
    (a, b) =>
      Number(a.doneCountToday > 0) - Number(b.doneCountToday > 0) ||
      rank(a) - rank(b) ||
      a.name.localeCompare(b.name, "fr"),
  );
}

export interface GroupAreaRef {
  id: string;
  archived?: boolean;
}

export interface HabitGroup<A extends GroupAreaRef, H> {
  key: string;
  area: A | undefined;
  items: H[];
}

/**
 * Groups habits by Life Area. Order: active areas (in the given order), then archived areas,
 * then the single "no area" group (key "none"). Habits keep their incoming order inside a group.
 */
export function groupHabitsByArea<A extends GroupAreaRef, H extends { lifeAreaId: string | null }>(
  habits: readonly H[],
  areas: readonly A[],
): HabitGroup<A, H>[] {
  const areaMap = new Map(areas.map((a) => [a.id, a]));
  const groups: HabitGroup<A, H>[] = [];
  for (const habit of habits) {
    const key = habit.lifeAreaId && areaMap.has(habit.lifeAreaId) ? habit.lifeAreaId : "none";
    let group = groups.find((g) => g.key === key);
    if (!group) {
      group = { key, area: key === "none" ? undefined : areaMap.get(key), items: [] };
      groups.push(group);
    }
    group.items.push(habit);
  }
  const rank = (g: HabitGroup<A, H>) => (g.key === "none" ? 2 : g.area?.archived ? 1 : 0);
  return groups.sort((a, b) => rank(a) - rank(b));
}

export interface LabelAreaRef {
  name: string;
  archived?: boolean;
}

/** Display name of a Life Area; archived ones carry the "(archivé)" mark. */
export function areaDisplayName(area: LabelAreaRef, suffix: (name: string) => string): string {
  return area.archived ? suffix(area.name) : area.name;
}

/** Areas for an item's form select: active ones, plus the item's own area when archived. */
export function selectableAreas<A extends GroupAreaRef>(areas: readonly A[], currentAreaId: string | null | undefined): A[] {
  return areas.filter((a) => !a.archived || a.id === currentAreaId);
}

/** Areas for a filter select: active ones, plus archived ones that still own at least one item. */
export function filterableAreas<A extends GroupAreaRef>(areas: readonly A[], items: readonly { lifeAreaId: string | null }[]): A[] {
  return areas.filter((a) => !a.archived || items.some((i) => i.lifeAreaId === a.id));
}

/** A filter value may pre-select an area for a new item only if that area is active. */
export function defaultAreaFromFilter(areas: readonly GroupAreaRef[], filter: string): string | null {
  return areas.some((a) => a.id === filter && !a.archived) ? filter : null;
}
