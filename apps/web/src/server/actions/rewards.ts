"use server";

import {
  claimCustomReward,
  createCustomReward,
  deleteCustomReward,
  updateCustomReward,
} from "../services/rewards";
import type { CreateCustomRewardInput, UpdateCustomRewardInput } from "../services/schemas";
import { runAction } from "./result";

export async function createCustomRewardAction(input: CreateCustomRewardInput) {
  return runAction((ctx) => createCustomReward(ctx, input));
}

export async function updateCustomRewardAction(id: string, input: UpdateCustomRewardInput) {
  return runAction((ctx) => updateCustomReward(ctx, id, input));
}

export async function deleteCustomRewardAction(id: string) {
  return runAction((ctx) => deleteCustomReward(ctx, id));
}

/** `INSUFFICIENT_GOLD`, and `ALREADY_CLAIMED` for a one-off reward. */
export async function claimCustomRewardAction(id: string) {
  return runAction((ctx) => claimCustomReward(ctx, id));
}
