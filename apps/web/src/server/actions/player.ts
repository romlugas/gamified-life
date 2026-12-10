"use server";

import { claimDailyLogin } from "../services/login";
import { updateAvatar } from "../services/player";
import type { UpdateAvatarInput } from "../services/schemas";
import { recomputeTotals } from "../services/ledger";
import { runAction } from "./result";

/** Daily login claim: once per game day (`ALREADY_CLAIMED_TODAY`). */
export async function claimDailyLoginAction() {
  return runAction((ctx) => claimDailyLogin(ctx));
}

/** Any subset of `{ name, primaryColor, secondaryColor, loginExp, baseGold }`. */
export async function updateAvatarAction(input: UpdateAvatarInput) {
  return runAction((ctx) => updateAvatar(ctx, input));
}

/** Rebuilds the cached totals and streaks from the ledger (repair tool). */
export async function recomputeTotalsAction() {
  return runAction(async (ctx) => ({ data: await recomputeTotals(ctx), events: [] }));
}
