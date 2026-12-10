import { assertAmount, divRoundHalfUp } from "./math";
import { streakBonusPct } from "./streaks";
import type { ActionDifficulty, EngineConfig, Reward, TaskDifficulty } from "./types";

export interface HabitRewardInput {
  difficulty: ActionDifficulty;
  habitExp: number;
  habitGold: number;
  /** Habit streak including the day of this execution (>= 1). */
  streak: number;
  /** True for the first execution of the habit in the game day. */
  firstOfDay: boolean;
}

export interface TaskRewardInput {
  difficulty: TaskDifficulty;
  taskExp: number;
}

export interface QuestRewardInput {
  difficulty: ActionDifficulty;
  questExp: number;
}

export interface SkillRewardInput {
  difficulty: ActionDifficulty;
  skillExp: number;
}

export interface LoginRewardInput {
  loginExp: number;
  /** Login Gold (`avatar.baseGold`). */
  baseGold: number;
  /** Login streak including today (>= 1). */
  streak: number;
}

function pct(table: Readonly<Record<string, number>>, key: string): number {
  const value = table[key];
  if (value === undefined) throw new RangeError(`Unknown difficulty "${key}"`);
  return value;
}

/** Base Gold of a task, quest or skill (spec §5): `roundHalfUp(baseExp * goldPerExpPct / 100)`. */
function baseGold(baseExp: number, config: EngineConfig): number {
  return divRoundHalfUp(baseExp * config.goldPerExpPct, 100);
}

/** Execute a habit: `roundHalfUp(base * diff * streakBonus)`, one rounding per amount. */
export function habitReward(input: HabitRewardInput, config: EngineConfig): Reward {
  assertAmount(input.habitExp, "habitExp");
  assertAmount(input.habitGold, "habitGold");
  const diff = pct(config.actionDifficultyPct, input.difficulty);
  const bonus = streakBonusPct(input.streak, config.habitStreak);
  return {
    exp: divRoundHalfUp(input.habitExp * diff * bonus, 10_000),
    gold: divRoundHalfUp(input.habitGold * diff * bonus, 10_000),
    statPoints: input.firstOfDay ? config.statPoints.habitFirstOfDay : 0,
  };
}

/** Complete a task. */
export function taskReward(input: TaskRewardInput, config: EngineConfig): Reward {
  assertAmount(input.taskExp, "taskExp");
  const diff = pct(config.taskDifficultyPct, input.difficulty);
  return {
    exp: divRoundHalfUp(input.taskExp * diff, 100),
    gold: divRoundHalfUp(baseGold(input.taskExp, config) * diff, 100),
    statPoints: pct(config.statPoints.task, input.difficulty),
  };
}

/** Complete a quest. */
export function questReward(input: QuestRewardInput, config: EngineConfig): Reward {
  assertAmount(input.questExp, "questExp");
  const diff = pct(config.actionDifficultyPct, input.difficulty);
  return {
    exp: divRoundHalfUp(input.questExp * diff, 100),
    gold: divRoundHalfUp(baseGold(input.questExp, config) * diff, 100),
    statPoints: pct(config.statPoints.quest, input.difficulty),
  };
}

/** Master a skill. */
export function skillReward(input: SkillRewardInput, config: EngineConfig): Reward {
  assertAmount(input.skillExp, "skillExp");
  const diff = pct(config.actionDifficultyPct, input.difficulty);
  return {
    exp: divRoundHalfUp(input.skillExp * diff, 100),
    gold: divRoundHalfUp(baseGold(input.skillExp, config) * diff, 100),
    statPoints: pct(config.statPoints.skill, input.difficulty),
  };
}

/** Daily login claim, with the login streak bonus. */
export function loginReward(input: LoginRewardInput, config: EngineConfig): Reward {
  assertAmount(input.loginExp, "loginExp");
  assertAmount(input.baseGold, "baseGold");
  const bonus = streakBonusPct(input.streak, config.loginStreak);
  return {
    exp: divRoundHalfUp(input.loginExp * bonus, 100),
    gold: divRoundHalfUp(input.baseGold * bonus, 100),
    statPoints: 0,
  };
}
