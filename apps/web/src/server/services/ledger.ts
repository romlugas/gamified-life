import {
  applyEarn,
  levelFromExp,
  streakFromDays,
  type DomainEvent,
  type PlayerState,
  type Reward,
} from "@gamified-life/engine";
import type { Transaction as LedgerRow } from "../../generated/prisma/client";
import { AVATAR_ID } from "../seed";
import { loadEngineConfig } from "./config";
import { inTransaction, today, type Db, type ServiceContext, type Tx } from "./context";
import { ServiceError } from "./errors";
import { ERROR_MESSAGES, formatReward, type NotificationKind } from "./messages";

/**
 * The ledger helpers (ADR 0001 D3). The `Transaction` table is the source of truth. Every helper
 * here must run inside `inTransaction`, so the ledger row, the notifications and the cached totals
 * of `Avatar` and `LifeArea` are committed together.
 */

export type TransactionSource = LedgerRow["source"];

export interface EarnEntry {
  source: TransactionSource;
  sourceId?: string | null;
  lifeAreaId?: string | null;
  reward: Reward;
  /** Ledger label, for example the habit name. */
  label: string;
  /** Kind and title of the notification of the action itself. */
  notification: { kind: NotificationKind; title: string };
}

/** Player and area totals after the write, so the UI does not have to refetch. */
export interface LedgerSnapshot {
  player: { totalExp: number; gold: number; statPoints: number; level: number };
  area: { id: string; totalExp: number; level: number } | null;
}

export interface RecordedEntry {
  transactionId: string;
  reward: Reward;
  events: DomainEvent[];
  snapshot: LedgerSnapshot;
}

export async function getAvatar(db: Db) {
  const avatar = await db.avatar.findUnique({ where: { id: AVATAR_ID } });
  if (!avatar) throw new ServiceError("NOT_SET_UP", ERROR_MESSAGES.NOT_SET_UP);
  return avatar;
}

/** Negation that never produces -0 (SQLite would store it as 0, but tests compare with toEqual). */
function negate(value: number): number {
  return value === 0 ? 0 : -value;
}

/**
 * Records one earn: the `Transaction` row, the cached totals, one notification for the action and
 * one more for each `LEVEL_UP` and `RANK_UP` the engine reports (spec §8).
 */
export async function recordEarn(
  ctx: ServiceContext,
  tx: Tx,
  entry: EarnEntry,
): Promise<RecordedEntry> {
  const avatar = await getAvatar(tx);
  const area = entry.lifeAreaId
    ? await tx.lifeArea.findUnique({ where: { id: entry.lifeAreaId } })
    : null;
  if (entry.lifeAreaId && !area) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
  const config = await loadEngineConfig(tx);

  const before: PlayerState = {
    totalExp: avatar.totalExp,
    gold: avatar.gold,
    statPoints: avatar.statPoints,
    areas: area ? { [area.id]: { exp: area.totalExp } } : {},
  };
  const { state, events } = applyEarn(before, entry.reward, area?.id ?? null, config);

  const transaction = await tx.transaction.create({
    data: {
      gameDay: today(ctx),
      direction: "EARN",
      source: entry.source,
      sourceId: entry.sourceId ?? null,
      lifeAreaId: area?.id ?? null,
      exp: entry.reward.exp,
      gold: entry.reward.gold,
      statPoints: entry.reward.statPoints,
      label: entry.label,
    },
  });
  await tx.avatar.update({
    where: { id: avatar.id },
    data: { totalExp: state.totalExp, gold: state.gold, statPoints: state.statPoints },
  });
  if (area) {
    await tx.lifeArea.update({
      where: { id: area.id },
      data: {
        totalExp: state.areas[area.id]?.exp ?? area.totalExp,
        totalGold: { increment: entry.reward.gold },
      },
    });
  }

  await tx.notification.create({
    data: {
      kind: entry.notification.kind,
      title: entry.notification.title,
      body: [entry.label, formatReward(entry.reward)].filter(Boolean).join(" · "),
      exp: entry.reward.exp,
      gold: entry.reward.gold,
      transactionId: transaction.id,
    },
  });
  for (const event of events) {
    if (event.type === "LEVEL_UP") {
      const areaName = event.scope === "area" ? area?.name : undefined;
      await tx.notification.create({
        data: {
          kind: "LEVEL_UP",
          title: areaName ? `Niveau ${event.to} en ${areaName} !` : `Niveau ${event.to} atteint !`,
          body: `Tu passes du niveau ${event.from} au niveau ${event.to}.`,
          transactionId: transaction.id,
        },
      });
    } else if (event.type === "RANK_UP") {
      await tx.notification.create({
        data: {
          kind: "RANK_UP",
          title: `Nouveau rang : ${event.name}`,
          body: `Rang ${event.from} → ${event.to}.`,
          transactionId: transaction.id,
        },
      });
    }
  }

  return {
    transactionId: transaction.id,
    reward: entry.reward,
    events,
    snapshot: {
      player: {
        totalExp: state.totalExp,
        gold: state.gold,
        statPoints: state.statPoints,
        level: levelFromExp(state.totalExp, config.playerCurve).level,
      },
      area: area
        ? {
            id: area.id,
            totalExp: state.areas[area.id]?.exp ?? area.totalExp,
            level: levelFromExp(state.areas[area.id]?.exp ?? area.totalExp, config.areaCurve).level,
          }
        : null,
    },
  };
}

/**
 * Reverses a ledger row (undo, reopen): writes one row with the exact opposite amounts and
 * `reversalOfId` set, applies the opposite to the cached totals and writes one notification.
 * Nothing is recomputed and no level event is produced (spec §7). The reversal keeps the
 * direction of the original, so a reversed earn also lowers the area's Gold.
 * Raises `NOT_FOUND`, or `ALREADY_REVERSED` for a row that is a reversal or was reversed.
 */
export async function reverseTransaction(
  ctx: ServiceContext,
  tx: Tx,
  transactionId: string,
  title: string,
): Promise<{ transactionId: string; events: DomainEvent[]; snapshot: LedgerSnapshot }> {
  const original = await tx.transaction.findUnique({
    where: { id: transactionId },
    include: { _count: { select: { reversals: true } } },
  });
  if (!original) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
  if (original.reversalOfId !== null || original._count.reversals > 0) {
    throw new ServiceError("ALREADY_REVERSED", ERROR_MESSAGES.ALREADY_REVERSED);
  }
  const avatar = await getAvatar(tx);
  const config = await loadEngineConfig(tx);

  const reward: Reward = {
    exp: negate(original.exp),
    gold: negate(original.gold),
    statPoints: negate(original.statPoints),
  };
  const reversal = await tx.transaction.create({
    data: {
      gameDay: today(ctx),
      direction: original.direction,
      source: original.source,
      sourceId: original.sourceId,
      lifeAreaId: original.lifeAreaId,
      ...reward,
      label: original.label,
      reversalOfId: original.id,
    },
  });
  const updatedAvatar = await tx.avatar.update({
    where: { id: avatar.id },
    data: {
      totalExp: { increment: reward.exp },
      gold: { increment: reward.gold },
      statPoints: { increment: reward.statPoints },
    },
  });
  let area: LedgerSnapshot["area"] = null;
  if (original.lifeAreaId) {
    const updated = await tx.lifeArea.update({
      where: { id: original.lifeAreaId },
      data: {
        totalExp: { increment: reward.exp },
        ...(original.direction === "EARN" ? { totalGold: { increment: reward.gold } } : {}),
      },
    });
    area = {
      id: updated.id,
      totalExp: updated.totalExp,
      level: levelFromExp(updated.totalExp, config.areaCurve).level,
    };
  }
  await tx.notification.create({
    data: {
      kind: "REVERSED",
      title,
      body: [original.label, formatReward(reward)].filter(Boolean).join(" · "),
      exp: reward.exp,
      gold: reward.gold,
      transactionId: reversal.id,
    },
  });
  return {
    transactionId: reversal.id,
    events: [{ type: "REVERSED", transactionId: original.id }],
    snapshot: {
      player: {
        totalExp: updatedAvatar.totalExp,
        gold: updatedAvatar.gold,
        statPoints: updatedAvatar.statPoints,
        level: levelFromExp(updatedAvatar.totalExp, config.playerCurve).level,
      },
      area,
    },
  };
}

export interface RecomputeReport {
  avatarChanged: boolean;
  areasChanged: number;
  habitsChanged: number;
}

/**
 * Rebuilds every cached value from the ledger and the logs (ADR 0001 D3): Avatar EXP, Gold, stat
 * points and login streak, LifeArea EXP and Gold, Habit streaks. Idempotent. Use it when the
 * caches are suspected to have drifted.
 */
export async function recomputeTotals(ctx: ServiceContext): Promise<RecomputeReport> {
  return inTransaction(ctx, async (tx) => {
    const day = today(ctx);
    const avatar = await getAvatar(tx);

    const [all, spentOnStats] = await Promise.all([
      tx.transaction.aggregate({ _sum: { exp: true, gold: true, statPoints: true } }),
      tx.statTransaction.aggregate({ _sum: { cost: true } }),
    ]);
    const loginDays = await tx.transaction.findMany({
      where: { source: "LOGIN", reversalOfId: null, reversals: { none: {} } },
      distinct: ["gameDay"],
      select: { gameDay: true },
      orderBy: { gameDay: "asc" },
    });
    const loginList = loginDays.map((r) => r.gameDay);
    const totals = {
      totalExp: all._sum.exp ?? 0,
      gold: all._sum.gold ?? 0,
      statPoints: (all._sum.statPoints ?? 0) - (spentOnStats._sum.cost ?? 0),
      loginStreak: streakFromDays(loginList, day),
      lastLoginDay: loginList.at(-1) ?? null,
    };
    const avatarChanged =
      avatar.totalExp !== totals.totalExp ||
      avatar.gold !== totals.gold ||
      avatar.statPoints !== totals.statPoints ||
      avatar.loginStreak !== totals.loginStreak ||
      avatar.lastLoginDay !== totals.lastLoginDay;
    if (avatarChanged) await tx.avatar.update({ where: { id: avatar.id }, data: totals });

    const [expByArea, goldByArea, areas] = await Promise.all([
      tx.transaction.groupBy({ by: ["lifeAreaId"], _sum: { exp: true } }),
      tx.transaction.groupBy({
        by: ["lifeAreaId"],
        where: { direction: "EARN" },
        _sum: { gold: true },
      }),
      tx.lifeArea.findMany(),
    ]);
    const exp = new Map(expByArea.map((r) => [r.lifeAreaId, r._sum.exp ?? 0]));
    const gold = new Map(goldByArea.map((r) => [r.lifeAreaId, r._sum.gold ?? 0]));
    let areasChanged = 0;
    for (const area of areas) {
      const totalExp = exp.get(area.id) ?? 0;
      const totalGold = gold.get(area.id) ?? 0;
      if (area.totalExp !== totalExp || area.totalGold !== totalGold) {
        areasChanged += 1;
        await tx.lifeArea.update({ where: { id: area.id }, data: { totalExp, totalGold } });
      }
    }

    const [habits, logs] = await Promise.all([
      tx.habit.findMany(),
      tx.habitLog.findMany({ select: { habitId: true, gameDay: true } }),
    ]);
    const daysByHabit = new Map<string, string[]>();
    for (const log of logs) {
      const list = daysByHabit.get(log.habitId) ?? [];
      list.push(log.gameDay);
      daysByHabit.set(log.habitId, list);
    }
    let habitsChanged = 0;
    for (const habit of habits) {
      const days = daysByHabit.get(habit.id) ?? [];
      const streak = streakFromDays(days, day);
      const lastDoneDay = days.length > 0 ? days.reduce((a, b) => (a > b ? a : b)) : null;
      if (habit.streak !== streak || habit.lastDoneDay !== lastDoneDay) {
        habitsChanged += 1;
        await tx.habit.update({ where: { id: habit.id }, data: { streak, lastDoneDay } });
      }
    }
    return { avatarChanged, areasChanged, habitsChanged };
  });
}
