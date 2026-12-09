import type { EngineConfig } from "./types";

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

/** Default configuration (spec §2 to §6). Changing a default is a spec change. */
export const DEFAULT_CONFIG: EngineConfig = deepFreeze({
  playerCurve: { base: 25, exponent: 1.5 },
  areaCurve: { base: 10, exponent: 1.5 },
  ranks: [
    { tier: 1, name: "Novice", minLevel: 1 },
    { tier: 2, name: "Apprenti", minLevel: 5 },
    { tier: 3, name: "Aventurier", minLevel: 10 },
    { tier: 4, name: "Explorateur", minLevel: 15 },
    { tier: 5, name: "Vétéran", minLevel: 20 },
    { tier: 6, name: "Élite", minLevel: 30 },
    { tier: 7, name: "Champion", minLevel: 40 },
    { tier: 8, name: "Maître", minLevel: 50 },
    { tier: 9, name: "Grand maître", minLevel: 65 },
    { tier: 10, name: "Légende", minLevel: 80 },
  ],
  actionDifficultyPct: { EASY: 50, NORMAL: 100, HARD: 150, GOD_MODE: 250 },
  taskDifficultyPct: { EASY: 50, MEDIUM: 100, HARD: 150, FOCUS: 200 },
  goldPerExpPct: 10,
  habitStreak: { stepPct: 5, maxSteps: 10 },
  loginStreak: { stepPct: 10, maxSteps: 10 },
  statPoints: {
    habitFirstOfDay: 1,
    task: { EASY: 1, MEDIUM: 1, HARD: 2, FOCUS: 3 },
    quest: { EASY: 3, NORMAL: 5, HARD: 8, GOD_MODE: 12 },
    skill: { EASY: 5, NORMAL: 10, HARD: 15, GOD_MODE: 25 },
  },
  statUpgrade: { baseCost: 1, levelsPerStep: 5, maxLevel: 100 },
  defaults: {
    habitExp: 50,
    habitGold: 5,
    taskExp: 100,
    questExp: 500,
    skillExp: 1000,
    loginExp: 20,
    loginGold: 10,
    maxBaseValue: 100_000,
  },
});
