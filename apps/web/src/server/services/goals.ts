import {
  checkCompletion,
  questReward,
  skillReward,
  type EngineConfig,
  type Reward,
} from "@gamified-life/engine";
import type { Difficulty, QuestStage } from "../../generated/prisma/client";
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
import { ERROR_MESSAGES, type NotificationKind } from "./messages";
import {
  createQuestSchema,
  createSkillSchema,
  goalStageChangeSchema,
  idSchema,
  parseInput,
  reopenSchema,
  updateQuestSchema,
  updateSkillSchema,
  type GoalStageChangeInput,
  type ReopenInput,
} from "./schemas";
import type { z } from "zod";

/**
 * Quests and Skills are the same thing with different names, rewards and fields (spec §4, §5,
 * §10): a stage, a difficulty, a base EXP, an optional Life Area and deadline, a reward when they
 * are completed ("mastered" for a skill), the progress of their linked tasks. This module holds the
 * shared implementation; `quests.ts` and `skills.ts` bind it to one table each.
 */

export type GoalStage = QuestStage;
export type GoalDifficulty = Difficulty;

/** The columns both tables share, with the table-specific ones under their own names. */
interface RawGoal {
  id: string;
  title: string;
  description: string;
  deadline: Date | null;
  stage: QuestStage;
  difficulty: Difficulty;
  lifeAreaId: string | null;
  completionTransactionId: string | null;
  createdAt: Date;
  [column: string]: unknown;
}

/** The part of a Prisma delegate (`db.quest` or `db.skill`) that this module uses. */
interface GoalDelegate {
  findUnique(args: { where: { id: string } }): Promise<RawGoal | null>;
  findMany(args: { orderBy: object[] }): Promise<RawGoal[]>;
  create(args: { data: Record<string, unknown> }): Promise<RawGoal>;
  update(args: { where: { id: string }; data: Record<string, unknown> }): Promise<RawGoal>;
  delete(args: { where: { id: string } }): Promise<unknown>;
}

export interface GoalSpec {
  /** The task column that links a task to this kind of goal. */
  taskLink: "questId" | "skillId";
  /** Column of the base EXP: `questExp` or `skillExp`. */
  expField: "questExp" | "skillExp";
  /** Column set when the goal is completed: `completedAt` or `masteredAt`. */
  doneField: "completedAt" | "masteredAt";
  source: "QUEST" | "SKILL";
  notificationKind: NotificationKind;
  titles: { completed: string; reopened: string };
  createSchema: z.ZodType<Record<string, unknown>>;
  updateSchema: z.ZodType<Record<string, unknown>>;
  delegate(db: Db): GoalDelegate;
  reward(input: { difficulty: Difficulty; exp: number }, config: EngineConfig): Reward;
  defaultExp(config: EngineConfig): number;
}

export const QUEST_SPEC: GoalSpec = {
  createSchema: createQuestSchema,
  updateSchema: updateQuestSchema,
  taskLink: "questId",
  expField: "questExp",
  doneField: "completedAt",
  source: "QUEST",
  notificationKind: "QUEST",
  titles: { completed: "Quête accomplie", reopened: "Quête rouverte" },
  delegate: (db) => db.quest as unknown as GoalDelegate,
  reward: (input, config) =>
    questReward({ difficulty: input.difficulty, questExp: input.exp }, config),
  defaultExp: (config) => config.defaults.questExp,
};

export const SKILL_SPEC: GoalSpec = {
  createSchema: createSkillSchema,
  updateSchema: updateSkillSchema,
  taskLink: "skillId",
  expField: "skillExp",
  doneField: "masteredAt",
  source: "SKILL",
  notificationKind: "SKILL",
  titles: { completed: "Compétence maîtrisée", reopened: "Compétence rouverte" },
  delegate: (db) => db.skill as unknown as GoalDelegate,
  reward: (input, config) =>
    skillReward({ difficulty: input.difficulty, skillExp: input.exp }, config),
  defaultExp: (config) => config.defaults.skillExp,
};

/** What a goal looks like, before the table-specific field names are applied. */
export interface GoalDto {
  id: string;
  title: string;
  description: string;
  /** ISO 8601 instant (a date-only input is stored at 00:00 UTC). */
  deadline: string | null;
  stage: GoalStage;
  difficulty: GoalDifficulty;
  lifeAreaId: string | null;
  /** Linked tasks, and how many of them are completed. */
  taskCount: number;
  completedTaskCount: number;
  /** `completedTaskCount / taskCount`, 0 when there is no task (spec §7). It never changes the reward. */
  progress: number;
  /** What completing it gives (or gave, with today's settings). */
  reward: Reward;
  /**
   * What the completion transaction actually paid (the amounts a reopen takes back), whatever the
   * goal or the settings say today. Null unless the goal is `COMPLETED`.
   */
  earned: Reward | null;
  createdAt: string;
  [field: string]: unknown;
}

export interface GoalStageData {
  goal: GoalDto;
  transactionId: string | null;
  reward: Reward | null;
  snapshot: LedgerSnapshot | null;
}

export interface TaskCounts {
  total: number;
  completed: number;
}

export function createGoalService(spec: GoalSpec) {
  const orderBy = [{ createdAt: "asc" }, { id: "asc" }];

  async function taskCounts(db: Db, ids: string[]): Promise<Map<string, TaskCounts>> {
    const counts = new Map<string, TaskCounts>();
    if (ids.length === 0) return counts;
    const rows = await db.task.groupBy({
      by: [spec.taskLink, "stage"],
      where: spec.taskLink === "questId" ? { questId: { in: ids } } : { skillId: { in: ids } },
      _count: { _all: true },
    });
    for (const row of rows) {
      const goalId = row[spec.taskLink];
      if (!goalId) continue;
      const entry = counts.get(goalId) ?? { total: 0, completed: 0 };
      entry.total += row._count._all;
      if (row.stage === "COMPLETED") entry.completed += row._count._all;
      counts.set(goalId, entry);
    }
    return counts;
  }

  /** The reward paid for each completed goal of `rows`, in one query. */
  function earnedOf(db: Db, rows: RawGoal[]): Promise<Map<string, Reward>> {
    return paidRewards(
      db,
      rows.filter((r) => r.stage === "COMPLETED").map((r) => r.completionTransactionId),
    );
  }

  function toDto(
    row: RawGoal,
    counts: TaskCounts | undefined,
    config: EngineConfig,
    paid: Map<string, Reward>,
  ): GoalDto {
    const { total, completed } = counts ?? { total: 0, completed: 0 };
    const exp = row[spec.expField] as number;
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      deadline: iso(row.deadline),
      stage: row.stage,
      difficulty: row.difficulty,
      [spec.expField]: exp,
      lifeAreaId: row.lifeAreaId,
      [spec.doneField]: iso(row[spec.doneField] as Date | null),
      taskCount: total,
      completedTaskCount: completed,
      progress: total === 0 ? 0 : completed / total,
      reward: spec.reward({ difficulty: row.difficulty, exp }, config),
      earned:
        row.stage === "COMPLETED" && row.completionTransactionId
          ? (paid.get(row.completionTransactionId) ?? null)
          : null,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async function find(db: Db, id: string): Promise<RawGoal> {
    const row = await spec.delegate(db).findUnique({ where: { id } });
    if (!row) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
    return row;
  }

  async function dtoOf(db: Db, id: string): Promise<GoalDto> {
    const [row, config, counts] = await Promise.all([
      find(db, id),
      loadEngineConfig(db),
      taskCounts(db, [id]),
    ]);
    return toDto(row, counts.get(id), config, await earnedOf(db, [row]));
  }

  async function list(ctx: ServiceContext): Promise<GoalDto[]> {
    const [config, rows] = await Promise.all([
      loadEngineConfig(ctx.db),
      spec.delegate(ctx.db).findMany({ orderBy }),
    ]);
    const counts = await taskCounts(
      ctx.db,
      rows.map((r) => r.id),
    );
    const paid = await earnedOf(ctx.db, rows);
    return rows.map((row) => toDto(row, counts.get(row.id), config, paid));
  }

  async function get(ctx: ServiceContext, id: string): Promise<GoalDto> {
    return dtoOf(ctx.db, parseInput(idSchema, id));
  }

  async function create(ctx: ServiceContext, input: unknown): Promise<ServiceResult<GoalDto>> {
    const data = parseInput(spec.createSchema, input);
    await assertLinksExist(ctx.db, data);
    const config = await loadEngineConfig(ctx.db);
    const row = await spec.delegate(ctx.db).create({
      data: { ...data, [spec.expField]: data[spec.expField] ?? spec.defaultExp(config) },
    });
    return { data: await dtoOf(ctx.db, row.id), events: [] };
  }

  async function update(
    ctx: ServiceContext,
    id: string,
    input: unknown,
  ): Promise<ServiceResult<GoalDto>> {
    const goalId = parseInput(idSchema, id);
    const data = parseInput(spec.updateSchema, input);
    await find(ctx.db, goalId);
    await assertLinksExist(ctx.db, data);
    await spec.delegate(ctx.db).update({ where: { id: goalId }, data });
    return { data: await dtoOf(ctx.db, goalId), events: [] };
  }

  /** Linked tasks are kept and unlinked; what a completed goal already paid stays in the ledger. */
  async function remove(ctx: ServiceContext, id: string): Promise<ServiceResult<{ id: string }>> {
    const goalId = parseInput(idSchema, id);
    await find(ctx.db, goalId);
    await spec.delegate(ctx.db).delete({ where: { id: goalId } });
    return { data: { id: goalId }, events: [] };
  }

  async function complete(
    ctx: ServiceContext,
    tx: Tx,
    row: RawGoal,
  ): Promise<ServiceResult<GoalStageData>> {
    const check = checkCompletion(row.stage === "COMPLETED");
    if (!check.ok) throw new ServiceError(check.error, ERROR_MESSAGES[check.error]);
    const config = await loadEngineConfig(tx);
    const reward = spec.reward(
      { difficulty: row.difficulty, exp: row[spec.expField] as number },
      config,
    );
    const recorded = await recordEarn(ctx, tx, {
      source: spec.source,
      sourceId: row.id,
      lifeAreaId: row.lifeAreaId,
      reward,
      label: row.title,
      notification: { kind: spec.notificationKind, title: spec.titles.completed },
    });
    await spec.delegate(tx).update({
      where: { id: row.id },
      data: {
        stage: "COMPLETED",
        [spec.doneField]: ctx.now,
        completionTransactionId: recorded.transactionId,
      },
    });
    return {
      data: {
        goal: await dtoOf(tx, row.id),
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
    row: RawGoal,
    stage: Exclude<QuestStage, "COMPLETED">,
  ): Promise<ServiceResult<GoalStageData>> {
    if (row.stage !== "COMPLETED") {
      throw new ServiceError("NOT_COMPLETED", ERROR_MESSAGES.NOT_COMPLETED);
    }
    const reversal = row.completionTransactionId
      ? await reverseTransaction(ctx, tx, row.completionTransactionId, spec.titles.reopened)
      : null;
    await spec.delegate(tx).update({
      where: { id: row.id },
      data: { stage, [spec.doneField]: null, completionTransactionId: null },
    });
    return {
      data: {
        goal: await dtoOf(tx, row.id),
        transactionId: reversal?.transactionId ?? null,
        reward: null,
        snapshot: reversal?.snapshot ?? null,
      },
      events: reversal?.events ?? [],
    };
  }

  /**
   * Moves to a stage (spec §7). `COMPLETED` pays the reward once, whatever the progress
   * (`ALREADY_COMPLETED` the second time). Leaving `COMPLETED` reverses it with one row of exact
   * opposite amounts. Other moves only change the stage.
   */
  async function setStage(
    ctx: ServiceContext,
    input: GoalStageChangeInput,
  ): Promise<ServiceResult<GoalStageData>> {
    const { id, stage } = parseInput(goalStageChangeSchema, input);
    return inTransaction(ctx, async (tx) => {
      const row = await find(tx, id);
      if (stage === "COMPLETED") return complete(ctx, tx, row);
      if (row.stage === "COMPLETED") return reopen(ctx, tx, row, stage);
      if (row.stage !== stage) await spec.delegate(tx).update({ where: { id }, data: { stage } });
      return {
        data: { goal: await dtoOf(tx, id), transactionId: null, reward: null, snapshot: null },
        events: [],
      };
    });
  }

  function completeById(ctx: ServiceContext, id: string) {
    return setStage(ctx, { id: parseInput(idSchema, id), stage: "COMPLETED" });
  }

  /** Reopens a completed goal into `stage` (default `ADVANCING`; `PENDING` is a task stage and is refused). */
  async function reopenById(
    ctx: ServiceContext,
    input: ReopenInput,
  ): Promise<ServiceResult<GoalStageData>> {
    const { id, stage = "ADVANCING" } = parseInput(reopenSchema, input);
    if (stage === "PENDING") {
      throw new ServiceError("VALIDATION", ERROR_MESSAGES.VALIDATION, {
        stage: ["Only tasks have a PENDING stage"],
      });
    }
    return inTransaction(ctx, async (tx) => reopen(ctx, tx, await find(tx, id), stage));
  }

  return {
    list,
    get,
    create,
    update,
    remove,
    setStage,
    complete: completeById,
    reopen: reopenById,
  };
}

/** Renames the generic `goal` key of a result (`quest` or `skill`). */
export function renameGoal<K extends string>(
  key: K,
  result: ServiceResult<GoalStageData>,
): ServiceResult<{ [P in K]: GoalDto } & Omit<GoalStageData, "goal">> {
  const { goal, ...rest } = result.data;
  return {
    data: { [key]: goal, ...rest } as { [P in K]: GoalDto } & Omit<GoalStageData, "goal">,
    events: result.events,
  };
}
