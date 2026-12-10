"use server";

import {
  createStatAttribute,
  deleteStatAttribute,
  updateStatAttribute,
  upgradeStat,
} from "../services/stats";
import type { CreateStatAttributeInput, UpdateStatAttributeInput } from "../services/schemas";
import { runAction } from "./result";

export async function createStatAttributeAction(input: CreateStatAttributeInput) {
  return runAction((ctx) => createStatAttribute(ctx, input));
}

export async function updateStatAttributeAction(id: string, input: UpdateStatAttributeInput) {
  return runAction((ctx) => updateStatAttribute(ctx, id, input));
}

/** Only an attribute that was never upgraded, else `HAS_HISTORY`. */
export async function deleteStatAttributeAction(id: string) {
  return runAction((ctx) => deleteStatAttribute(ctx, id));
}

/** One level, for `1 + floor(level / 5)` stat points: `INSUFFICIENT_STAT_POINTS`, `MAX_LEVEL`. */
export async function upgradeStatAction(id: string) {
  return runAction((ctx) => upgradeStat(ctx, id));
}
