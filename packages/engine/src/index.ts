export * from "./types";
export { DEFAULT_CONFIG } from "./config";
export { roundHalfUp } from "./math";
export { gameDay, yesterday, daysBetween } from "./days";
export { expToNext, cumulativeExp, levelFromExp, rankForLevel, validateRanks } from "./levels";
export { streakFromDays, streakBonusPct } from "./streaks";
export {
  habitReward,
  taskReward,
  questReward,
  skillReward,
  loginReward,
  type HabitRewardInput,
  type TaskRewardInput,
  type QuestRewardInput,
  type SkillRewardInput,
  type LoginRewardInput,
} from "./rewards";
export {
  statUpgradeCost,
  checkPurchase,
  checkStatUpgrade,
  checkHabitExecution,
  checkUndo,
  checkCompletion,
  checkLoginClaim,
} from "./checks";
export { applyEarn } from "./earn";

/** Kept from the scaffold (ROM-187): `apps/web` still displays it. */
export const ENGINE_NAME = "Gamified Life engine";
