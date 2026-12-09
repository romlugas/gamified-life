/** Shared types of the engine. Spec: docs/spec/engine.md. */

/** Difficulty of a habit, a quest or a skill (spec §4). */
export type ActionDifficulty = "EASY" | "NORMAL" | "HARD" | "GOD_MODE";
/** Difficulty of a task (spec §4). */
export type TaskDifficulty = "EASY" | "MEDIUM" | "HARD" | "FOCUS";

/** Level curve: `expToNext(L) = roundHalfUp(base * L^exponent)` (spec §2). */
export interface Curve {
  readonly base: number;
  readonly exponent: number;
}

export interface LevelInfo {
  level: number;
  /** EXP earned since the start of `level`. */
  expIntoLevel: number;
  /** EXP needed to go from `level` to `level + 1`. */
  expForNext: number;
  /** `expIntoLevel / expForNext`, 0 <= progress < 1. */
  progress: number;
}

export interface RankDef {
  /** 1-based tier. */
  readonly tier: number;
  readonly name: string;
  /** Minimum player level for this tier. */
  readonly minLevel: number;
}

/** `bonusPct = 100 + stepPct * min(streak - 1, maxSteps)` (spec §6). */
export interface StreakRule {
  readonly stepPct: number;
  readonly maxSteps: number;
}

export interface StatUpgradeRule {
  /** Cost of the first step, in stat points. */
  readonly baseCost: number;
  /** The cost grows by 1 every `levelsPerStep` levels. */
  readonly levelsPerStep: number;
  readonly maxLevel: number;
}

export interface EngineConfig {
  readonly playerCurve: Curve;
  readonly areaCurve: Curve;
  readonly ranks: readonly RankDef[];
  /** Habit, quest and skill difficulty multipliers, in percent. */
  readonly actionDifficultyPct: Readonly<Record<ActionDifficulty, number>>;
  /** Task difficulty multipliers, in percent. */
  readonly taskDifficultyPct: Readonly<Record<TaskDifficulty, number>>;
  /** Base Gold of tasks, quests and skills: `roundHalfUp(baseExp * goldPerExpPct / 100)`. */
  readonly goldPerExpPct: number;
  readonly habitStreak: StreakRule;
  readonly loginStreak: StreakRule;
  readonly statPoints: {
    /** Stat points for the first execution of a habit in a game day. */
    readonly habitFirstOfDay: number;
    readonly task: Readonly<Record<TaskDifficulty, number>>;
    readonly quest: Readonly<Record<ActionDifficulty, number>>;
    readonly skill: Readonly<Record<ActionDifficulty, number>>;
  };
  readonly statUpgrade: StatUpgradeRule;
  /** Default base values of new entities (editable per entity). */
  readonly defaults: {
    readonly habitExp: number;
    readonly habitGold: number;
    readonly taskExp: number;
    readonly questExp: number;
    readonly skillExp: number;
    readonly loginExp: number;
    readonly loginGold: number;
    /** Allowed range of a base value is 0 to this value. */
    readonly maxBaseValue: number;
  };
}

export interface Reward {
  exp: number;
  gold: number;
  statPoints: number;
}

export interface PlayerState {
  totalExp: number;
  gold: number;
  statPoints: number;
  areas: Record<string, { exp: number }>;
}

/** Domain events (spec §8). */
export type DomainEvent =
  | { type: "EXP_GAINED"; amount: number; areaId?: string }
  | { type: "GOLD_GAINED"; amount: number }
  | { type: "GOLD_SPENT"; amount: number }
  | { type: "STAT_POINTS_GAINED"; amount: number }
  | { type: "LEVEL_UP"; scope: "player" | "area"; areaId?: string; from: number; to: number }
  | { type: "RANK_UP"; from: number; to: number; name: string }
  | {
      type: "STREAK_UPDATED";
      kind: "login" | "habit";
      habitId?: string;
      streak: number;
      bonusPct: number;
    }
  | { type: "STREAK_LOST"; kind: "login" | "habit"; habitId?: string; previous: number }
  | { type: "ITEM_PURCHASED"; kind: "market" | "reward"; itemId: string; price: number }
  | { type: "STAT_UPGRADED"; attributeId: string; from: number; to: number; cost: number }
  | { type: "REVERSED"; transactionId: string };

/** Typed rule errors (spec §7). The services map them to user messages. */
export type ErrorCode =
  | "ALREADY_DONE_TODAY"
  | "ARCHIVED"
  | "UNDO_WINDOW_CLOSED"
  | "ALREADY_COMPLETED"
  | "ALREADY_CLAIMED_TODAY"
  | "INSUFFICIENT_GOLD"
  | "ALREADY_CLAIMED"
  | "INSUFFICIENT_STAT_POINTS"
  | "MAX_LEVEL";

export type Result<T extends object = object> =
  ({ ok: true } & T) | { ok: false; error: ErrorCode };
