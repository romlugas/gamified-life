import type { Reward } from "@gamified-life/engine";
import type { ServiceContext, ServiceResult } from "./context";
import {
  createGoalService,
  renameGoal,
  SKILL_SPEC,
  type GoalDto,
  type GoalStageData,
} from "./goals";
import type {
  CreateSkillInput,
  GoalStageChangeInput,
  ReopenInput,
  UpdateSkillInput,
} from "./schemas";
import type { LedgerSnapshot } from "./ledger";

/**
 * A skill: a long-term goal, same shape as a quest with its own base EXP (`skillExp`, default
 * 1000). Tasks link to it with `Task.skillId`. Moving it to `COMPLETED` is "mastering" it
 * (`masteredAt`); the reward is paid once and reversed when it is reopened.
 */
export type SkillDto = GoalDto & { skillExp: number; masteredAt: string | null };
export interface SkillStageData {
  skill: SkillDto;
  transactionId: string | null;
  reward: Reward | null;
  snapshot: LedgerSnapshot | null;
}

const service = createGoalService(SKILL_SPEC);

export const listSkills = (ctx: ServiceContext) => service.list(ctx) as Promise<SkillDto[]>;
export const getSkill = (ctx: ServiceContext, id: string) =>
  service.get(ctx, id) as Promise<SkillDto>;
export const createSkill = (ctx: ServiceContext, input: CreateSkillInput) =>
  service.create(ctx, input) as Promise<ServiceResult<SkillDto>>;
export const updateSkill = (ctx: ServiceContext, id: string, input: UpdateSkillInput) =>
  service.update(ctx, id, input) as Promise<ServiceResult<SkillDto>>;
export const deleteSkill = (ctx: ServiceContext, id: string) => service.remove(ctx, id);

async function asSkill(result: Promise<ServiceResult<GoalStageData>>) {
  return renameGoal("skill", await result) as unknown as ServiceResult<SkillStageData>;
}
export const setSkillStage = (ctx: ServiceContext, input: GoalStageChangeInput) =>
  asSkill(service.setStage(ctx, input));
/** Masters a skill: the same as moving it to `COMPLETED`. */
export const masterSkill = (ctx: ServiceContext, id: string) => asSkill(service.complete(ctx, id));
export const reopenSkill = (ctx: ServiceContext, input: ReopenInput) =>
  asSkill(service.reopen(ctx, input));
