"use server";

import type { UpdateRanksInput, UpdateSettingsInput } from "../services/schemas";
import { resetRanks, updateRanks, updateSettings } from "../services/settings";
import { runAction } from "./result";

/** Any subset of `theme`, `sceneMode`, `reducedMotion`, `confirmStatUpgrade`, `engineOverrides`. */
export async function updateSettingsAction(input: UpdateSettingsInput) {
  return runAction((ctx) => updateSettings(ctx, input));
}

/** All 10 ranks at once; refused as a whole when the thresholds are not strictly increasing. */
export async function updateRanksAction(input: UpdateRanksInput) {
  return runAction((ctx) => updateRanks(ctx, input));
}

export async function resetRanksAction() {
  return runAction((ctx) => resetRanks(ctx));
}
