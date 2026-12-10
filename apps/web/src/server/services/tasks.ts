import { checkCompletion, taskReward, type EngineConfig, type Reward } from "@gamified-life/engine";
import type { Prisma } from "../../generated/prisma/client";
import { loadEngineConfig } from "./config";
import {
  inTransaction,
  type Db,
  type ServiceContext,
  type ServiceResult,
  type Tx,
} from "./context";
import { ServiceError } from "./errors";
import { paidRewards, recordEarn, reverseTransaction, type LedgerSnapshot } from "./ledger";
import { assertLinksExist, iso } from "./links";
import { ERROR_MESSAGES } from "./messages";
import {
  createSubTaskSchema,
  createTaskSchema,
  idSchema,
  listTasksSchema,
  parseInput,
  reopenSchema,
  reorderSubTasksSchema,
  taskStageChangeSchema,
  toggleSubTaskSchema,
  updateSubTaskSchema,
  updateTaskSchema,
  type CreateSubTaskInput,
  type CreateTaskInput,
  type ListTasksInput,
  type ReopenInput,
  type ReorderSubTasksInput,
  type TaskStageChangeInput,
  type ToggleSubTaskInput,
  type UpdateSubTaskInput,
  type UpdateTaskInput,
} from "./schemas";

const TASK_INCLUDE = {
  subTasks: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }, { id: "asc" }] },
} satisfies Prisma.TaskInclude;
type TaskRow = Prisma.TaskGetPayload<{ include: typeof TASK_INCLUDE }>;

export type TaskStage = TaskRow["stage"];
export type TaskDifficulty = TaskRow["difficulty"];

export interface SubTaskDto {
  id: string;
  title: string;
  done: boolean;
  sortOrder: number;
}

export interface TaskDto {
  id: string;
  title: string;
  notes: string;
  difficulty: TaskDifficulty;
  taskExp: number;
  stage: TaskStage;
  /** ISO 8601 instant. A date-only input is stored at 00:00 UTC: show its first 10 characters. */
  due: string | null;
  completedAt: string | null;
  lifeAreaId: string | null;
  questId: string | null;
  skillId: string | null;
  /** Informational: what the player will treat themself to. It pays nothing (spec §10). */
  customRewardId: string | null;
  subTasks: SubTaskDto[];
  subTaskCount: number;
  subTasksDone: number;
  /** What completing the task gives (or gave, with today's settings). */
  reward: Reward;
  /**
   * What the completion transaction actually paid (the amounts a reopen takes back), whatever the
   * task or the settings say today. Null unless the task is `COMPLETED`.
   */
  earned: Reward | null;
  createdAt: string;
}

function toDto(task: TaskRow, config: EngineConfig, earned: Reward | null = null): TaskDto {
  return {
    id: task.id,
    title: task.title,
    notes: task.notes,
    difficulty: task.difficulty,
    taskExp: task.taskExp,
    stage: task.stage,
    due: iso(task.due),
    completedAt: iso(task.completedAt),
    lifeAreaId: task.lifeAreaId,
    questId: task.questId,
    skillId: task.skillId,
    customRewardId: task.customRewardId,
    subTasks: task.subTasks.map((s) => ({
      id: s.id,
      title: s.title,
      done: s.done,
      sortOrder: s.sortOrder,
    })),
    subTaskCount: task.subTasks.length,
    subTasksDone: task.subTasks.filter((s) => s.done).length,
    reward: taskReward({ difficulty: task.difficulty, taskExp: task.taskExp }, config),
    earned: task.stage === "COMPLETED" ? earned : null,
    createdAt: task.createdAt.toISOString(),
  };
}

/** The reward paid for each completed task of `tasks`, in one query. */
async function earnedOf(db: Db, tasks: TaskRow[]): Promise<Map<string, Reward>> {
  return paidRewards(
    db,
    tasks.filter((t) => t.stage === "COMPLETED").map((t) => t.completionTransactionId),
  );
}

function earnedFor(task: TaskRow, paid: Map<string, Reward>): Reward | null {
  return task.completionTransactionId ? (paid.get(task.completionTransactionId) ?? null) : null;
}

async function findTask(db: Db, id: string): Promise<TaskRow> {
  const task = await db.task.findUnique({ where: { id }, include: TASK_INCLUDE });
  if (!task) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
  return task;
}

async function taskDto(db: Db, id: string): Promise<TaskDto> {
  const [task, config] = await Promise.all([findTask(db, id), loadEngineConfig(db)]);
  return toDto(task, config, earnedFor(task, await earnedOf(db, [task])));
}

/**
 * Tasks in creation order. Filters: `stage` (one or several), `lifeAreaId`, `questId`, `skillId`,
 * `customRewardId`.
 */
export async function listTasks(
  ctx: ServiceContext,
  input: ListTasksInput = {},
): Promise<TaskDto[]> {
  const { stage, ...links } = parseInput(listTasksSchema, input);
  const [config, tasks] = await Promise.all([
    loadEngineConfig(ctx.db),
    ctx.db.task.findMany({
      where: {
        ...links,
        ...(stage ? { stage: Array.isArray(stage) ? { in: stage } : stage } : {}),
      },
      include: TASK_INCLUDE,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    }),
  ]);
  const paid = await earnedOf(ctx.db, tasks);
  return tasks.map((task) => toDto(task, config, earnedFor(task, paid)));
}

export async function getTask(ctx: ServiceContext, id: string): Promise<TaskDto> {
  return taskDto(ctx.db, parseInput(idSchema, id));
}

export async function createTask(
  ctx: ServiceContext,
  input: CreateTaskInput,
): Promise<ServiceResult<TaskDto>> {
  const { subTasks, ...data } = parseInput(createTaskSchema, input);
  await assertLinksExist(ctx.db, data);
  const config = await loadEngineConfig(ctx.db);
  const task = await ctx.db.task.create({
    data: {
      ...data,
      taskExp: data.taskExp ?? config.defaults.taskExp,
      ...(subTasks
        ? { subTasks: { create: subTasks.map((title, sortOrder) => ({ title, sortOrder })) } }
        : {}),
    },
    include: TASK_INCLUDE,
  });
  return { data: toDto(task, config), events: [] };
}

/**
 * Edits a task. The stage has its own function (`setTaskStage`). A change of difficulty or EXP on
 * a completed task does not change what it already paid; reopening reverses the original amounts.
 */
export async function updateTask(
  ctx: ServiceContext,
  id: string,
  input: UpdateTaskInput,
): Promise<ServiceResult<TaskDto>> {
  const taskId = parseInput(idSchema, id);
  const data = parseInput(updateTaskSchema, input);
  await findTask(ctx.db, taskId);
  await assertLinksExist(ctx.db, data);
  await ctx.db.task.update({ where: { id: taskId }, data });
  return { data: await taskDto(ctx.db, taskId), events: [] };
}

/**
 * Deletes a task and its checklist. What a completed task already paid stays in the ledger (the
 * history keeps its rows); reopen it first to take the reward back.
 */
export async function deleteTask(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<{ id: string }>> {
  const taskId = parseInput(idSchema, id);
  await findTask(ctx.db, taskId);
  await ctx.db.task.delete({ where: { id: taskId } });
  return { data: { id: taskId }, events: [] };
}

// ---------------------------------------------------------------- Stage changes

export interface TaskStageData {
  task: TaskDto;
  /** The ledger row written by the change: the completion, or the reversal on a reopen. */
  transactionId: string | null;
  /** The reward of a completion; null for any other change. */
  reward: Reward | null;
  snapshot: LedgerSnapshot | null;
}

async function complete(
  ctx: ServiceContext,
  tx: Tx,
  task: TaskRow,
): Promise<ServiceResult<TaskStageData>> {
  const check = checkCompletion(task.stage === "COMPLETED");
  if (!check.ok) throw new ServiceError(check.error, ERROR_MESSAGES[check.error]);
  const config = await loadEngineConfig(tx);
  const reward = taskReward({ difficulty: task.difficulty, taskExp: task.taskExp }, config);
  const recorded = await recordEarn(ctx, tx, {
    source: "TASK",
    sourceId: task.id,
    lifeAreaId: task.lifeAreaId,
    reward,
    label: task.title,
    notification: { kind: "TASK", title: "Tâche accomplie" },
  });
  await tx.task.update({
    where: { id: task.id },
    data: {
      stage: "COMPLETED",
      completedAt: ctx.now,
      completionTransactionId: recorded.transactionId,
    },
  });
  return {
    data: {
      task: await taskDto(tx, task.id),
      transactionId: recorded.transactionId,
      reward,
      snapshot: recorded.snapshot,
    },
    events: recorded.events,
  };
}

async function reopen(
  ctx: ServiceContext,
  tx: Tx,
  task: TaskRow,
  stage: Exclude<TaskStage, "COMPLETED">,
): Promise<ServiceResult<TaskStageData>> {
  if (task.stage !== "COMPLETED")
    throw new ServiceError("NOT_COMPLETED", ERROR_MESSAGES.NOT_COMPLETED);
  const reversal = task.completionTransactionId
    ? await reverseTransaction(ctx, tx, task.completionTransactionId, "Tâche rouverte")
    : null;
  await tx.task.update({
    where: { id: task.id },
    data: { stage, completedAt: null, completionTransactionId: null },
  });
  return {
    data: {
      task: await taskDto(tx, task.id),
      transactionId: reversal?.transactionId ?? null,
      reward: null,
      snapshot: reversal?.snapshot ?? null,
    },
    events: reversal?.events ?? [],
  };
}

/**
 * Moves a task to a stage (spec §7). Moving to `COMPLETED` pays the reward once (a task that is
 * already completed raises `ALREADY_COMPLETED`). Moving a completed task to any other stage
 * reopens it: one reversal row with the exact opposite amounts. Other moves only change the stage.
 */
export async function setTaskStage(
  ctx: ServiceContext,
  input: TaskStageChangeInput,
): Promise<ServiceResult<TaskStageData>> {
  const { id, stage } = parseInput(taskStageChangeSchema, input);
  return inTransaction(ctx, async (tx) => {
    const task = await findTask(tx, id);
    if (stage === "COMPLETED") return complete(ctx, tx, task);
    if (task.stage === "COMPLETED") return reopen(ctx, tx, task, stage);
    if (task.stage !== stage) await tx.task.update({ where: { id }, data: { stage } });
    return {
      data: { task: await taskDto(tx, id), transactionId: null, reward: null, snapshot: null },
      events: [],
    };
  });
}

/** Completes a task (the same as `setTaskStage` with `COMPLETED`). */
export function completeTask(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<TaskStageData>> {
  return setTaskStage(ctx, { id: parseInput(idSchema, id), stage: "COMPLETED" });
}

/**
 * Reopens a completed task and takes its reward back. The task goes to `stage` (default
 * `ADVANCING`; `QUEUED` is not a task stage and is refused). `NOT_COMPLETED` when it is not
 * completed.
 */
export async function reopenTask(
  ctx: ServiceContext,
  input: ReopenInput,
): Promise<ServiceResult<TaskStageData>> {
  const { id, stage = "ADVANCING" } = parseInput(reopenSchema, input);
  if (stage === "QUEUED") {
    throw new ServiceError("VALIDATION", ERROR_MESSAGES.VALIDATION, {
      stage: ["A task has no QUEUED stage"],
    });
  }
  return inTransaction(ctx, async (tx) => reopen(ctx, tx, await findTask(tx, id), stage));
}

// ---------------------------------------------------------------- Checklist

async function findSubTask(db: Db, id: string) {
  const subTask = await db.subTask.findUnique({ where: { id } });
  if (!subTask) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
  return subTask;
}

/** Adds an item at the end of a task's checklist. Returns the whole task. */
export async function createSubTask(
  ctx: ServiceContext,
  input: CreateSubTaskInput,
): Promise<ServiceResult<TaskDto>> {
  const { taskId, title } = parseInput(createSubTaskSchema, input);
  await inTransaction(ctx, async (tx) => {
    await findTask(tx, taskId);
    const last = await tx.subTask.aggregate({ where: { taskId }, _max: { sortOrder: true } });
    await tx.subTask.create({
      data: { taskId, title, sortOrder: (last._max.sortOrder ?? -1) + 1 },
    });
  });
  return { data: await taskDto(ctx.db, taskId), events: [] };
}

export async function updateSubTask(
  ctx: ServiceContext,
  id: string,
  input: UpdateSubTaskInput,
): Promise<ServiceResult<TaskDto>> {
  const subTaskId = parseInput(idSchema, id);
  const data = parseInput(updateSubTaskSchema, input);
  const { taskId } = await findSubTask(ctx.db, subTaskId);
  await ctx.db.subTask.update({ where: { id: subTaskId }, data });
  return { data: await taskDto(ctx.db, taskId), events: [] };
}

/** Checks or unchecks an item: `done` when given, otherwise the opposite of the current state. */
export async function toggleSubTask(
  ctx: ServiceContext,
  input: ToggleSubTaskInput,
): Promise<ServiceResult<TaskDto>> {
  const { id, done } = parseInput(toggleSubTaskSchema, input);
  const subTask = await findSubTask(ctx.db, id);
  await ctx.db.subTask.update({ where: { id }, data: { done: done ?? !subTask.done } });
  return { data: await taskDto(ctx.db, subTask.taskId), events: [] };
}

export async function deleteSubTask(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<TaskDto>> {
  const subTaskId = parseInput(idSchema, id);
  const { taskId } = await findSubTask(ctx.db, subTaskId);
  await ctx.db.subTask.delete({ where: { id: subTaskId } });
  return { data: await taskDto(ctx.db, taskId), events: [] };
}

/**
 * Sets the order of a checklist: `ids` come first, in the given order, and the items that are not
 * listed keep their relative order after them. An id of another task raises `NOT_FOUND`.
 */
export async function reorderSubTasks(
  ctx: ServiceContext,
  input: ReorderSubTasksInput,
): Promise<ServiceResult<TaskDto>> {
  const { taskId, ids } = parseInput(reorderSubTasksSchema, input);
  await inTransaction(ctx, async (tx) => {
    const task = await findTask(tx, taskId);
    const known = new Set(task.subTasks.map((s) => s.id));
    if (ids.some((id) => !known.has(id))) {
      throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
    }
    const listed = new Set(ids);
    const order = [...ids, ...task.subTasks.map((s) => s.id).filter((id) => !listed.has(id))];
    for (const [index, id] of order.entries()) {
      await tx.subTask.update({ where: { id }, data: { sortOrder: index } });
    }
  });
  return { data: await taskDto(ctx.db, taskId), events: [] };
}
