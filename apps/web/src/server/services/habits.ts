import {
  checkHabitExecution,
  checkUndo,
  habitReward,
  streakBonusPct,
  streakFromDays,
  type EngineConfig,
  type Reward,
} from "@gamified-life/engine";
import type { Habit } from "../../generated/prisma/client";
import { loadEngineConfig } from "./config";
import {
  inTransaction,
  today,
  type Db,
  type ServiceContext,
  type ServiceResult,
  type Tx,
} from "./context";
import { ServiceError } from "./errors";
import { recordEarn, reverseTransaction, type LedgerSnapshot } from "./ledger";
import { ERROR_MESSAGES } from "./messages";
import {
  archiveSchema,
  createHabitSchema,
  idSchema,
  parseInput,
  updateHabitSchema,
  type ArchiveInput,
  type CreateHabitInput,
  type UpdateHabitInput,
} from "./schemas";
import { effectiveStreak } from "./streak";

export type HabitDifficulty = Habit["difficulty"];

export interface HabitDto {
  id: string;
  name: string;
  lifeAreaId: string | null;
  difficulty: HabitDifficulty;
  habitExp: number;
  habitGold: number;
  repeatable: boolean;
  color: string;
  archived: boolean;
  /** Streak of the "today or yesterday" rule (0 when it is broken). */
  streak: number;
  lastDoneDay: string | null;
  /** Executions of the current game day (not counting the undone ones). */
  doneCountToday: number;
  /** False for a non-repeatable habit already done today, and for archived habits. */
  canExecute: boolean;
  /** True when today has an execution that can be undone. */
  canUndo: boolean;
  /** What the next execution would give (the button's preview). */
  nextReward: Reward;
  nextBonusPct: number;
}

function toDto(habit: Habit, doneCountToday: number, day: string, config: EngineConfig): HabitDto {
  const streak = effectiveStreak(habit.streak, habit.lastDoneDay, day);
  const doneToday = doneCountToday > 0;
  const nextStreak = doneToday ? Math.max(streak, 1) : streak + 1;
  return {
    id: habit.id,
    name: habit.name,
    lifeAreaId: habit.lifeAreaId,
    difficulty: habit.difficulty,
    habitExp: habit.habitExp,
    habitGold: habit.habitGold,
    repeatable: habit.repeatable,
    color: habit.color,
    archived: habit.archived,
    streak,
    lastDoneDay: habit.lastDoneDay,
    doneCountToday,
    canExecute: checkHabitExecution({
      archived: habit.archived,
      repeatable: habit.repeatable,
      doneToday,
    }).ok,
    canUndo: doneToday,
    nextReward: habitReward(
      {
        difficulty: habit.difficulty,
        habitExp: habit.habitExp,
        habitGold: habit.habitGold,
        streak: nextStreak,
        firstOfDay: !doneToday,
      },
      config,
    ),
    nextBonusPct: streakBonusPct(nextStreak, config.habitStreak),
  };
}

async function findHabit(db: Db, id: string): Promise<Habit> {
  const habit = await db.habit.findUnique({ where: { id } });
  if (!habit) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
  return habit;
}

async function assertAreaExists(db: Db, lifeAreaId: string | null | undefined): Promise<void> {
  if (!lifeAreaId) return;
  if (!(await db.lifeArea.findUnique({ where: { id: lifeAreaId }, select: { id: true } }))) {
    throw new ServiceError("VALIDATION", ERROR_MESSAGES.VALIDATION, {
      lifeAreaId: ["Unknown Life Area"],
    });
  }
}

async function doneCountsToday(
  db: Db,
  day: string,
  habitId?: string,
): Promise<Map<string, number>> {
  const rows = await db.habitLog.groupBy({
    by: ["habitId"],
    where: { gameDay: day, ...(habitId ? { habitId } : {}) },
    _count: { _all: true },
  });
  return new Map(rows.map((r) => [r.habitId, r._count._all]));
}

/** Habits in creation order, with today's state. Archived ones only when asked. */
export async function listHabits(
  ctx: ServiceContext,
  options: { includeArchived?: boolean } = {},
): Promise<HabitDto[]> {
  const day = today(ctx);
  const [config, habits, counts] = await Promise.all([
    loadEngineConfig(ctx.db),
    ctx.db.habit.findMany({
      where: options.includeArchived ? {} : { archived: false },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    }),
    doneCountsToday(ctx.db, day),
  ]);
  return habits.map((habit) => toDto(habit, counts.get(habit.id) ?? 0, day, config));
}

export async function getHabit(ctx: ServiceContext, id: string): Promise<HabitDto> {
  const habitId = parseInput(idSchema, id);
  const day = today(ctx);
  const habit = await findHabit(ctx.db, habitId);
  const [config, counts] = await Promise.all([
    loadEngineConfig(ctx.db),
    doneCountsToday(ctx.db, day, habitId),
  ]);
  return toDto(habit, counts.get(habitId) ?? 0, day, config);
}

async function habitDto(db: Db, ctx: ServiceContext, habit: Habit): Promise<HabitDto> {
  const day = today(ctx);
  const [config, counts] = await Promise.all([
    loadEngineConfig(db),
    doneCountsToday(db, day, habit.id),
  ]);
  return toDto(habit, counts.get(habit.id) ?? 0, day, config);
}

export async function createHabit(
  ctx: ServiceContext,
  input: CreateHabitInput,
): Promise<ServiceResult<HabitDto>> {
  const data = parseInput(createHabitSchema, input);
  await assertAreaExists(ctx.db, data.lifeAreaId);
  const config = await loadEngineConfig(ctx.db);
  const habit = await ctx.db.habit.create({
    data: {
      ...data,
      habitExp: data.habitExp ?? config.defaults.habitExp,
      habitGold: data.habitGold ?? config.defaults.habitGold,
    },
  });
  return { data: await habitDto(ctx.db, ctx, habit), events: [] };
}

/** Edits a habit. A change of difficulty, EXP or Gold only applies to future executions. */
export async function updateHabit(
  ctx: ServiceContext,
  id: string,
  input: UpdateHabitInput,
): Promise<ServiceResult<HabitDto>> {
  const habitId = parseInput(idSchema, id);
  const data = parseInput(updateHabitSchema, input);
  await findHabit(ctx.db, habitId);
  await assertAreaExists(ctx.db, data.lifeAreaId);
  const habit = await ctx.db.habit.update({ where: { id: habitId }, data });
  return { data: await habitDto(ctx.db, ctx, habit), events: [] };
}

/** Archives or restores a habit. An archived habit cannot run, but keeps its history. */
export async function setHabitArchived(
  ctx: ServiceContext,
  input: ArchiveInput,
): Promise<ServiceResult<HabitDto>> {
  const { id, archived } = parseInput(archiveSchema, input);
  await findHabit(ctx.db, id);
  const habit = await ctx.db.habit.update({ where: { id }, data: { archived } });
  return { data: await habitDto(ctx.db, ctx, habit), events: [] };
}

/** Deletes a habit that was never executed. A habit with history must be archived instead. */
export async function deleteHabit(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<{ id: string }>> {
  const habitId = parseInput(idSchema, id);
  await inTransaction(ctx, async (tx) => {
    await findHabit(tx, habitId);
    const hasHistory =
      (await tx.habitLog.count({ where: { habitId } })) > 0 ||
      (await tx.transaction.count({ where: { source: "HABIT", sourceId: habitId } })) > 0;
    if (hasHistory) throw new ServiceError("HAS_HISTORY", ERROR_MESSAGES.HAS_HISTORY);
    await tx.habit.delete({ where: { id: habitId } });
  });
  return { data: { id: habitId }, events: [] };
}

/**
 * Rebuilds the cached streak of a habit from its `HabitLog` rows (spec §6). The streak is
 * computed for `day`, so it is 0 when the last log is older than yesterday.
 */
export async function recomputeHabitStreak(
  tx: Tx,
  habitId: string,
  day: string,
): Promise<{ streak: number; lastDoneDay: string | null }> {
  const logs = await tx.habitLog.findMany({
    where: { habitId },
    distinct: ["gameDay"],
    select: { gameDay: true },
    orderBy: { gameDay: "asc" },
  });
  const days = logs.map((l) => l.gameDay);
  const streak = streakFromDays(days, day);
  const lastDoneDay = days.at(-1) ?? null;
  await tx.habit.update({ where: { id: habitId }, data: { streak, lastDoneDay } });
  return { streak, lastDoneDay };
}

export interface ExecuteHabitData {
  habit: HabitDto;
  transactionId: string;
  reward: Reward;
  streak: number;
  bonusPct: number;
  snapshot: LedgerSnapshot;
}

/**
 * Executes a habit (spec §5, §6, §7): reward with difficulty and streak bonus, one stat point for
 * the first execution of the game day, one ledger row, one notification, the habit's log and
 * streak. A non-repeatable habit runs once per game day (`ALREADY_DONE_TODAY`); an archived habit
 * cannot run (`ARCHIVED`).
 */
export async function executeHabit(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<ExecuteHabitData>> {
  const habitId = parseInput(idSchema, id);
  const day = today(ctx);
  const { data, events } = await inTransaction(ctx, async (tx) => {
    const habit = await findHabit(tx, habitId);
    const doneCount = await tx.habitLog.count({ where: { habitId, gameDay: day } });
    const check = checkHabitExecution({
      archived: habit.archived,
      repeatable: habit.repeatable,
      doneToday: doneCount > 0,
    });
    if (!check.ok) throw new ServiceError(check.error, ERROR_MESSAGES[check.error]);

    const config = await loadEngineConfig(tx);
    const previousDays = await tx.habitLog.findMany({
      where: { habitId },
      distinct: ["gameDay"],
      select: { gameDay: true },
    });
    const streak = streakFromDays([...previousDays.map((l) => l.gameDay), day], day);
    const reward = habitReward(
      {
        difficulty: habit.difficulty,
        habitExp: habit.habitExp,
        habitGold: habit.habitGold,
        streak,
        firstOfDay: doneCount === 0,
      },
      config,
    );
    const bonusPct = streakBonusPct(streak, config.habitStreak);

    const recorded = await recordEarn(ctx, tx, {
      source: "HABIT",
      sourceId: habit.id,
      lifeAreaId: habit.lifeAreaId,
      reward,
      label: habit.name,
      notification: { kind: "HABIT", title: "Habitude accomplie" },
    });
    await tx.habitLog.create({
      data: { habitId, gameDay: day, transactionId: recorded.transactionId },
    });
    const updated = await tx.habit.update({
      where: { id: habitId },
      data: { streak, lastDoneDay: day },
    });
    return {
      data: {
        habit: toDto(updated, doneCount + 1, day, config),
        transactionId: recorded.transactionId,
        reward,
        streak,
        bonusPct,
        snapshot: recorded.snapshot,
      },
      events: [
        ...recorded.events,
        { type: "STREAK_UPDATED" as const, kind: "habit" as const, habitId, streak, bonusPct },
      ],
    };
  });
  return { data, events };
}

export interface UndoHabitData {
  habit: HabitDto;
  /** The reversal row (the original row is never deleted). */
  transactionId: string;
  streak: number;
  snapshot: LedgerSnapshot;
}

/**
 * Undoes the latest execution of the current game day (spec §7): one reversal row with the exact
 * opposite amounts, the habit's log removed and its streak recomputed from the remaining logs.
 * Only today's executions can be undone (`UNDO_WINDOW_CLOSED` for an older one,
 * `NOTHING_TO_UNDO` when the habit never ran).
 */
export async function undoHabit(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<UndoHabitData>> {
  const habitId = parseInput(idSchema, id);
  const day = today(ctx);
  return inTransaction(ctx, async (tx) => {
    await findHabit(tx, habitId);
    const last = await tx.habitLog.findFirst({
      where: { habitId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
    if (!last) throw new ServiceError("NOTHING_TO_UNDO", ERROR_MESSAGES.NOTHING_TO_UNDO);
    const check = checkUndo(last.gameDay, day);
    if (!check.ok) throw new ServiceError(check.error, ERROR_MESSAGES[check.error]);

    const reversal = await reverseTransaction(ctx, tx, last.transactionId, "Habitude annulée");
    await tx.habitLog.delete({ where: { id: last.id } });
    const { streak } = await recomputeHabitStreak(tx, habitId, day);

    const habit = await findHabit(tx, habitId);
    const config = await loadEngineConfig(tx);
    const doneCount = await tx.habitLog.count({ where: { habitId, gameDay: day } });
    return {
      data: {
        habit: toDto(habit, doneCount, day, config),
        transactionId: reversal.transactionId,
        streak,
        snapshot: reversal.snapshot,
      },
      events: reversal.events,
    };
  });
}
