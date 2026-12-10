import type { Reward } from "@gamified-life/engine";
import type { ServiceContext, ServiceResult } from "./context";
import {
  createGoalService,
  QUEST_SPEC,
  renameGoal,
  type GoalDto,
  type GoalStageData,
} from "./goals";
import type {
  CreateQuestInput,
  GoalStageChangeInput,
  ReopenInput,
  UpdateQuestInput,
} from "./schemas";
import type { LedgerSnapshot } from "./ledger";

/**
 * A quest: a medium-term goal with a stage (`CAPTURE`, `QUEUED`, `ADVANCING`, `COMPLETED`), a
 * difficulty, a base EXP (`questExp`, default 500) and an optional Life Area and deadline. Tasks
 * link to it with `Task.questId`; its progress is the share of its tasks that are completed
 * (spec §7). Completing it pays the reward whatever the progress.
 */
export type QuestDto = GoalDto & { questExp: number; completedAt: string | null };
export interface QuestStageData {
  quest: QuestDto;
  transactionId: string | null;
  reward: Reward | null;
  snapshot: LedgerSnapshot | null;
}

const service = createGoalService(QUEST_SPEC);

export const listQuests = (ctx: ServiceContext) => service.list(ctx) as Promise<QuestDto[]>;
export const getQuest = (ctx: ServiceContext, id: string) =>
  service.get(ctx, id) as Promise<QuestDto>;
export const createQuest = (ctx: ServiceContext, input: CreateQuestInput) =>
  service.create(ctx, input) as Promise<ServiceResult<QuestDto>>;
export const updateQuest = (ctx: ServiceContext, id: string, input: UpdateQuestInput) =>
  service.update(ctx, id, input) as Promise<ServiceResult<QuestDto>>;
export const deleteQuest = (ctx: ServiceContext, id: string) => service.remove(ctx, id);

async function asQuest(result: Promise<ServiceResult<GoalStageData>>) {
  return renameGoal("quest", await result) as unknown as ServiceResult<QuestStageData>;
}
export const setQuestStage = (ctx: ServiceContext, input: GoalStageChangeInput) =>
  asQuest(service.setStage(ctx, input));
export const completeQuest = (ctx: ServiceContext, id: string) =>
  asQuest(service.complete(ctx, id));
export const reopenQuest = (ctx: ServiceContext, input: ReopenInput) =>
  asQuest(service.reopen(ctx, input));
