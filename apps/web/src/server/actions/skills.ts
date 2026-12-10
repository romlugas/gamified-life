"use server";

import {
  createSkill,
  deleteSkill,
  masterSkill,
  reopenSkill,
  setSkillStage,
  updateSkill,
} from "../services/skills";
import type {
  CreateSkillInput,
  GoalStageChangeInput,
  ReopenInput,
  UpdateSkillInput,
} from "../services/schemas";
import { runAction } from "./result";

export async function createSkillAction(input: CreateSkillInput) {
  return runAction((ctx) => createSkill(ctx, input));
}

export async function updateSkillAction(id: string, input: UpdateSkillInput) {
  return runAction((ctx) => updateSkill(ctx, id, input));
}

/** Tasks linked to the skill are kept and unlinked. */
export async function deleteSkillAction(id: string) {
  return runAction((ctx) => deleteSkill(ctx, id));
}

/** Any stage; `COMPLETED` (mastered) pays the reward, leaving it reverses it. */
export async function setSkillStageAction(input: GoalStageChangeInput) {
  return runAction((ctx) => setSkillStage(ctx, input));
}

export async function masterSkillAction(id: string) {
  return runAction((ctx) => masterSkill(ctx, id));
}

export async function reopenSkillAction(input: ReopenInput) {
  return runAction((ctx) => reopenSkill(ctx, input));
}
