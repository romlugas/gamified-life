import type { MessageKey, MessageParams } from "@/i18n/fr";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import type { GoalKind } from "@/lib/task-ui";
import type { GoalDto } from "@/server/services/goals";

/** A quest or a skill as the screens see them: the same shape, with the kind-specific fields resolved. */
export interface GoalView {
  id: string;
  title: string;
  description: string;
  deadline: string | null;
  stage: GoalDto["stage"];
  difficulty: "EASY" | "NORMAL" | "HARD" | "GOD_MODE";
  lifeAreaId: string | null;
  taskCount: number;
  completedTaskCount: number;
  progress: number;
  reward: GoalDto["reward"];
  earned: GoalDto["earned"];
  exp: number;
  doneAt: string | null;
}

export function toGoalView(kind: GoalKind, goal: GoalDto): GoalView {
  return {
    id: goal.id,
    title: goal.title,
    description: goal.description,
    deadline: goal.deadline,
    stage: goal.stage,
    difficulty: goal.difficulty,
    lifeAreaId: goal.lifeAreaId,
    taskCount: goal.taskCount,
    completedTaskCount: goal.completedTaskCount,
    progress: goal.progress,
    reward: goal.reward,
    earned: goal.earned,
    exp: Number(goal[kind === "quest" ? "questExp" : "skillExp"]),
    doneAt: (goal[kind === "quest" ? "completedAt" : "masteredAt"] as string | null) ?? null,
  };
}

/** Text of a kind-specific key: `gt("quest", "new")` reads `quest.new`. */
export function gt(kind: GoalKind, name: string, params?: MessageParams): string {
  return t(`${kind}.${name}` as MessageKey, params);
}

export function goalRewardText(reward: GoalDto["reward"]): string {
  return t("goal.reward", { exp: formatNumber(reward.exp), gold: formatNumber(reward.gold), points: formatNumber(reward.statPoints) });
}

/** What a reopen takes back: the amounts actually paid (`earned`), else the current reward. Stat points only when there are any. */
export function reopenAmountsText(paid: GoalDto["reward"] | null, fallback: GoalDto["reward"]): string {
  const r = paid ?? fallback;
  const exp = formatNumber(r.exp);
  const gold = formatNumber(r.gold);
  if (r.statPoints <= 0) return t("reopen.amounts", { exp, gold });
  return t(r.statPoints === 1 ? "reopen.amountsPoints.one" : "reopen.amountsPoints.other", { exp, gold, n: formatNumber(r.statPoints) });
}
