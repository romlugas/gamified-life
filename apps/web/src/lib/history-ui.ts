import type { ListTransactionsInput } from "@/server/services/schemas";
import type { MessageKey } from "@/i18n/fr";

/** Pure helpers of the Historique screen: filters, periods and the query sent to the server. */

export const SOURCES = ["HABIT", "TASK", "QUEST", "SKILL", "LOGIN", "REWARD", "MARKET", "ADJUSTMENT"] as const;
export type Source = (typeof SOURCES)[number];

export const SOURCE_LABEL: Record<Source, MessageKey> = {
  HABIT: "history.source.HABIT",
  TASK: "history.source.TASK",
  QUEST: "history.source.QUEST",
  SKILL: "history.source.SKILL",
  LOGIN: "history.source.LOGIN",
  REWARD: "history.source.REWARD",
  MARKET: "history.source.MARKET",
  ADJUSTMENT: "history.source.ADJUSTMENT",
};

export type Period = "7d" | "30d" | "all";
export const PERIODS: readonly Period[] = ["7d", "30d", "all"];
export type Direction = "all" | "EARN" | "SPEND";
export const DIRECTIONS: readonly Direction[] = ["EARN", "SPEND", "all"];

export interface HistoryFilters {
  source: Source | "";
  lifeAreaId: string;
  period: Period;
  direction: Direction;
}

export const DEFAULT_FILTERS: HistoryFilters = { source: "", lifeAreaId: "", period: "30d", direction: "all" };

/** Adds `days` (may be negative) to a `YYYY-MM-DD` game day. */
export function shiftDay(day: string, days: number): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date + days)).toISOString().slice(0, 10);
}

/** Game-day range of a period ending today (both ends included): "7d" is today and the 6 days before. */
export function periodFrom(period: Period, today: string): string | undefined {
  if (period === "all") return undefined;
  return shiftDay(today, period === "7d" ? -6 : -29);
}

export function buildQuery(filters: HistoryFilters, today: string, cursor?: string): ListTransactionsInput {
  const from = periodFrom(filters.period, today);
  return {
    limit: 30,
    ...(cursor ? { cursor } : {}),
    ...(filters.source ? { source: filters.source } : {}),
    ...(filters.lifeAreaId ? { lifeAreaId: filters.lifeAreaId } : {}),
    ...(filters.direction !== "all" ? { direction: filters.direction } : {}),
    ...(from ? { from } : {}),
  };
}

/** Number of filters that differ from the defaults (the badge of the "Filtres" button). */
export function activeFilterCount(filters: HistoryFilters): number {
  return (
    Number(filters.source !== "") +
    Number(filters.lifeAreaId !== "") +
    Number(filters.period !== DEFAULT_FILTERS.period) +
    Number(filters.direction !== "all")
  );
}

/**
 * Ids of the habit rows that "Annuler" may target: the latest executed row of each habit on the
 * current game day that no reversal cancels. The server undoes the latest execution of a habit,
 * so no other row may offer it.
 */
export function undoableRowIds(
  rows: readonly {
    id: string; source: string; sourceId: string | null; gameDay: string; reversed: boolean; reversalOfId: string | null;
  }[],
  today: string,
): Set<string> {
  const ids = new Set<string>();
  const seen = new Set<string>();
  for (const row of rows) {
    if (row.source !== "HABIT" || row.reversalOfId !== null || row.gameDay !== today || !row.sourceId) continue;
    if (seen.has(row.sourceId)) continue; // rows are newest first
    seen.add(row.sourceId);
    if (!row.reversed) ids.add(row.id);
  }
  return ids;
}
