import type { Prisma, Transaction } from "../../generated/prisma/client";
import type { ServiceContext } from "./context";
import { listTransactionsSchema, parseInput, type ListTransactionsInput } from "./schemas";

export type TransactionSourceName = Transaction["source"];

export interface TransactionDto {
  id: string;
  /** ISO 8601 instant (UTC). */
  createdAt: string;
  /** The game day the row belongs to (`YYYY-MM-DD`). */
  gameDay: string;
  direction: Transaction["direction"];
  source: TransactionSourceName;
  /** Id of the habit, task, quest, skill, item... behind the row. */
  sourceId: string | null;
  lifeAreaId: string | null;
  lifeAreaName: string | null;
  exp: number;
  /** Negative for a purchase or a reversal of a gain. */
  gold: number;
  statPoints: number;
  label: string;
  /** Set on a reversal row: the id of the row it cancels. */
  reversalOfId: string | null;
  /** True when a reversal row cancels this one (so "undo" must not be offered again). */
  reversed: boolean;
}

/** Sums over every row that matches the filters (not only the current page). */
export interface TransactionTotals {
  count: number;
  /** Net EXP, reversals and manual adjustments included. */
  exp: number;
  /** Gold of the `EARN` rows (net of reversals). */
  goldIn: number;
  /** Gold of the `SPEND` rows, as a positive number. */
  goldOut: number;
  statPoints: number;
}

export interface TransactionPage {
  items: TransactionDto[];
  nextCursor: string | null;
  totals: TransactionTotals;
}

export const DEFAULT_HISTORY_PAGE_SIZE = 30;

/**
 * The ledger, newest first, with cursor pagination (`limit` 1-100, default 30) and the filters
 * `source`, `sourceId`, `lifeAreaId`, `direction` and a game-day range (`from`, `to`, both
 * included). `totals` covers every row that matches the filters, in one grouped query.
 */
export async function listTransactions(
  ctx: ServiceContext,
  input: ListTransactionsInput = {},
): Promise<TransactionPage> {
  const {
    limit = DEFAULT_HISTORY_PAGE_SIZE,
    cursor,
    source,
    sourceId,
    lifeAreaId,
    direction,
    from,
    to,
  } = parseInput(listTransactionsSchema, input);
  const where: Prisma.TransactionWhereInput = {
    ...(source ? { source } : {}),
    ...(sourceId ? { sourceId } : {}),
    ...(lifeAreaId ? { lifeAreaId } : {}),
    ...(direction ? { direction } : {}),
    ...(from || to
      ? { gameDay: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } }
      : {}),
  };
  const [rows, grouped] = await Promise.all([
    ctx.db.transaction.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      include: {
        lifeArea: { select: { name: true } },
        _count: { select: { reversals: true } },
      },
    }),
    ctx.db.transaction.groupBy({
      by: ["direction"],
      where,
      _sum: { exp: true, gold: true, statPoints: true },
      _count: { _all: true },
    }),
  ]);
  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit);

  const totals: TransactionTotals = { count: 0, exp: 0, goldIn: 0, goldOut: 0, statPoints: 0 };
  for (const group of grouped) {
    totals.count += group._count._all;
    totals.exp += group._sum.exp ?? 0;
    totals.statPoints += group._sum.statPoints ?? 0;
    if (group.direction === "EARN") totals.goldIn += group._sum.gold ?? 0;
    else totals.goldOut -= group._sum.gold ?? 0;
  }
  return {
    items: items.map((row) => ({
      id: row.id,
      createdAt: row.createdAt.toISOString(),
      gameDay: row.gameDay,
      direction: row.direction,
      source: row.source,
      sourceId: row.sourceId,
      lifeAreaId: row.lifeAreaId,
      lifeAreaName: row.lifeArea?.name ?? null,
      exp: row.exp,
      gold: row.gold,
      statPoints: row.statPoints,
      label: row.label,
      reversalOfId: row.reversalOfId,
      reversed: row._count.reversals > 0,
    })),
    nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null,
    totals,
  };
}
