"use server";

import {
  completeQuest,
  createQuest,
  deleteQuest,
  reopenQuest,
  setQuestStage,
  updateQuest,
} from "../services/quests";
import type {
  CreateQuestInput,
  GoalStageChangeInput,
  ReopenInput,
  UpdateQuestInput,
} from "../services/schemas";
import { runAction } from "./result";

export async function createQuestAction(input: CreateQuestInput) {
  return runAction((ctx) => createQuest(ctx, input));
}

export async function updateQuestAction(id: string, input: UpdateQuestInput) {
  return runAction((ctx) => updateQuest(ctx, id, input));
}

/** Tasks linked to the quest are kept and unlinked. */
export async function deleteQuestAction(id: string) {
  return runAction((ctx) => deleteQuest(ctx, id));
}

/** Any stage; `COMPLETED` pays the reward, leaving `COMPLETED` reverses it. */
export async function setQuestStageAction(input: GoalStageChangeInput) {
  return runAction((ctx) => setQuestStage(ctx, input));
}

export async function completeQuestAction(id: string) {
  return runAction((ctx) => completeQuest(ctx, id));
}

export async function reopenQuestAction(input: ReopenInput) {
  return runAction((ctx) => reopenQuest(ctx, input));
}
