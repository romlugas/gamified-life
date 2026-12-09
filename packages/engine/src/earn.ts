import { levelFromExp, rankForLevel } from "./levels";
import type { DomainEvent, EngineConfig, PlayerState, Reward } from "./types";

/**
 * Apply an earned reward to the player state and return the new state with the
 * events (spec §8). Order: gains, then level and rank changes. Pure: `state` is
 * not modified.
 *
 * - Events are only produced for positive gains; negative amounts (manual EXP
 *   adjustments, reversals) update the state silently.
 * - `LEVEL_UP` is emitted once per scope, even when several levels are gained,
 *   and never when the level does not increase.
 * - Events for the player (`LEVEL_UP`, `RANK_UP`) come before the area `LEVEL_UP`.
 */
export function applyEarn(
  state: PlayerState,
  reward: Reward,
  areaId: string | null,
  config: EngineConfig,
): { state: PlayerState; events: DomainEvent[] } {
  const events: DomainEvent[] = [];
  const next: PlayerState = {
    totalExp: state.totalExp + reward.exp,
    gold: state.gold + reward.gold,
    statPoints: state.statPoints + reward.statPoints,
    areas: { ...state.areas },
  };

  if (reward.exp > 0) {
    events.push(
      areaId === null
        ? { type: "EXP_GAINED", amount: reward.exp }
        : { type: "EXP_GAINED", amount: reward.exp, areaId },
    );
  }
  if (reward.gold > 0) events.push({ type: "GOLD_GAINED", amount: reward.gold });
  if (reward.statPoints > 0) events.push({ type: "STAT_POINTS_GAINED", amount: reward.statPoints });

  const levelBefore = levelFromExp(state.totalExp, config.playerCurve).level;
  const levelAfter = levelFromExp(next.totalExp, config.playerCurve).level;
  if (levelAfter > levelBefore) {
    events.push({ type: "LEVEL_UP", scope: "player", from: levelBefore, to: levelAfter });
    const rankBefore = rankForLevel(levelBefore, config.ranks);
    const rankAfter = rankForLevel(levelAfter, config.ranks);
    if (rankAfter.tier > rankBefore.tier) {
      events.push({
        type: "RANK_UP",
        from: rankBefore.tier,
        to: rankAfter.tier,
        name: rankAfter.name,
      });
    }
  }

  if (areaId !== null) {
    const areaBefore = state.areas[areaId]?.exp ?? 0;
    const areaAfter = areaBefore + reward.exp;
    next.areas[areaId] = { exp: areaAfter };
    const from = levelFromExp(areaBefore, config.areaCurve).level;
    const to = levelFromExp(areaAfter, config.areaCurve).level;
    if (to > from) events.push({ type: "LEVEL_UP", scope: "area", areaId, from, to });
  }

  return { state: next, events };
}
