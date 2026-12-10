"use client";

import { Check, Flame, Repeat } from "lucide-react";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import { difficultyPct, type Difficulty } from "@/lib/game-ui";
import type { HabitDto } from "@/server/services/habits";
import type { ReactNode } from "react";

export interface AreaRef {
  id: string;
  name: string;
  barColor: string;
  archived?: boolean;
}

/** One habit card: one primary button (Valider), the rest in the "…" menu (design-system section 1). */
export function HabitRow({
  habit, area, busy, onExecute, onUndo, menu, showArea = true,
}: {
  habit: HabitDto;
  area: AreaRef | undefined;
  busy: boolean;
  onExecute: () => void;
  onUndo: () => void;
  menu?: ReactNode;
  showArea?: boolean;
}) {
  const done = habit.doneCountToday > 0;
  const reward = habit.nextReward;
  const rewardText = t("habit.reward", { exp: formatNumber(reward.exp), gold: formatNumber(reward.gold) });
  return (
    <li className="habit" data-done={done ? "true" : undefined} data-archived={habit.archived ? "true" : undefined}>
      <span className="habit__check" aria-hidden="true">
        {done ? <Check size={18} /> : <Repeat size={18} />}
      </span>
      <div className="habit__main">
        <p className="habit__name">
          <span className="habit__title">{habit.name}</span>
          {habit.repeatable ? <span className="chip">{t("habit.repeatable")}</span> : null}
        </p>
        <p className="habit__meta">
          {showArea && area ? (
            <span className="habit__area">
              <span className="dot" style={{ background: area.barColor }} aria-hidden="true" />
              {area.name}
            </span>
          ) : null}
          <span>{t(`difficulty.${habit.difficulty}` as Parameters<typeof t>[0])}<span className="sr-only"> ×{difficultyPct(habit.difficulty as Difficulty) / 100}</span></span>
          {habit.streak > 0 ? (
            <span className="habit__streak">
              <Flame size={16} aria-hidden="true" />
              {t("habit.streak", { n: habit.streak })}
              {habit.nextBonusPct > 0 ? ` · ${t("habit.bonus", { pct: habit.nextBonusPct })}` : ""}
            </span>
          ) : null}
        </p>
        {habit.repeatable && habit.doneCountToday > 0 ? (
          <p className="habit__count">{t("habit.doneCount", { n: habit.doneCountToday })}</p>
        ) : null}
      </div>
      <div className="habit__actions">
        {habit.canExecute ? (
          <button type="button" className="button button--primary habit__button" disabled={busy} onClick={onExecute}>
            <span>{t("habit.execute")}</span>
            <span className="habit__reward">{rewardText}</span>
          </button>
        ) : done && !habit.archived ? (
          <span className="habit__done">{t("habit.done")}</span>
        ) : null}
        {habit.canUndo ? (
          <button type="button" className="button button--ghost" disabled={busy} onClick={onUndo}
            aria-label={t("habit.undoLabel", { name: habit.name })}>
            {t("habit.undo")}
          </button>
        ) : null}
        {menu}
      </div>
    </li>
  );
}
