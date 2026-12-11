"use client";

import { CalendarClock, GraduationCap, Medal, ScrollText, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { t } from "@/i18n/fr";
import { areaDisplayName } from "@/lib/game-ui";
import { formatDay, formatNumber } from "@/lib/format";
import { splitObjectives } from "@/lib/journal-ui";
import type { TaskDto } from "@/server/services/tasks";
import { dayToDate } from "@/lib/game-ui";
import { GOAL_STAGES, dayDiff, dueDay, overdueDays, type GoalKind, type GoalStage } from "@/lib/task-ui";
import { Bar } from "../ui/Bar";
import { ActionMenu } from "../ui/ActionMenu";
import { gt, goalRewardText, type GoalView } from "./goal-kind";

export function GoalDeadline({ goal, today }: { goal: GoalView; today: string }) {
  const day = dueDay(goal.deadline);
  if (!day) return null;
  const date = formatDay(dayToDate(day));
  const late = overdueDays(goal, today);
  if (late > 0) {
    return (
      <span className="task__due task__due--late">
        <TriangleAlert size={16} aria-hidden="true" />
        {t(late < 2 ? "goal.deadline.overdue.one" : "goal.deadline.overdue.other", { n: late })}
      </span>
    );
  }
  const diff = dayDiff(today, day);
  const text = goal.stage === "COMPLETED" ? t("goal.deadline", { date }) : diff === 0 ? t("goal.deadline.today", { date }) : t("goal.deadline.in", { date, n: diff });
  return <span className="task__due"><CalendarClock size={16} aria-hidden="true" />{text}</span>;
}

export function GoalProgress({ goal }: { goal: GoalView }) {
  const label = goal.taskCount > 0 ? t("goal.progressTasks", { done: goal.completedTaskCount, total: goal.taskCount }) : t("goal.progressNone");
  return (
    <div className="goal__progress">
      <Bar progress={goal.progress} label={`${t("goal.progress")} : ${label}`} />
      <span className="num">{label}</span>
    </div>
  );
}

/** The linked tasks of a quest or skill, shown as its objectives (rpg-screens.md section 4). */
function Objectives({ tasks, busyId, onToggle, onAdd }: { tasks: TaskDto[]; busyId: string | null; onToggle: (task: TaskDto) => void; onAdd?: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const { shown, hidden } = splitObjectives(tasks, expanded);
  const doneCount = tasks.filter((task) => task.stage === "COMPLETED").length;
  return (
    <section className="objectives" aria-label={t("journal.objectives")}>
      <p className="objectives__head">
        <span>{t("journal.objectives")}</span>
        <span className="num">{t("journal.objectives.count", { done: doneCount, total: tasks.length })}</span>
      </p>
      {tasks.length === 0 ? (
        <p className="muted">{t("journal.objectives.none")}</p>
      ) : (
        <ul className="objectives__list">
          {shown.map((task) => (
            <li key={task.id} data-done={task.stage === "COMPLETED" ? "true" : undefined}>
              <label className="subtask__check">
                <input type="checkbox" checked={task.stage === "COMPLETED"} disabled={busyId === task.id}
                  aria-label={t("journal.objective.toggle", { name: task.title })} onChange={() => onToggle(task)} />
                <span>{task.title}</span>
              </label>
              <span className="muted task__reward num">{t("task.reward", { exp: formatNumber(task.reward.exp), gold: formatNumber(task.reward.gold) })}</span>
            </li>
          ))}
        </ul>
      )}
      {hidden > 0 || expanded ? (
        <button type="button" className="link-button" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
          {expanded ? t("journal.objectives.fewer") : t("journal.objectives.all", { n: tasks.length })}
        </button>
      ) : null}
      {onAdd ? (
        <button type="button" className="link-button" onClick={onAdd}>
          {t("journal.objectives.add")}
        </button>
      ) : null}
    </section>
  );
}

/** One quest or skill entry: description, objectives, reward, one primary button (rpg-screens.md section 4). */
export function GoalCard({
  kind, goal, area, today, busy, tasks, taskBusyId, onToggleTask, onAddObjective, onOpen, onComplete, onReopen, onMove, onEdit, onDelete,
}: {
  kind: GoalKind; goal: GoalView; area: { name: string; barColor: string } | undefined; today: string; busy: boolean;
  tasks: TaskDto[]; taskBusyId: string | null; onToggleTask: (task: TaskDto) => void; onAddObjective?: () => void;
  onOpen: () => void; onComplete: () => void; onReopen: () => void; onMove: (stage: GoalStage) => void; onEdit: () => void; onDelete: () => void;
}) {
  const done = goal.stage === "COMPLETED";
  const Icon = kind === "quest" ? ScrollText : GraduationCap;
  return (
    <li className="goal" data-done={done ? "true" : undefined}>
      <div className="goal__head">
        <button type="button" className="goal__title" onClick={onOpen}>
          <Icon size={20} aria-hidden="true" />
          <span>{goal.title}</span>
        </button>
        <ActionMenu
          label={t("goal.menu", { name: goal.title })}
          actions={[
            { label: t("common.edit"), onSelect: onEdit },
            ...GOAL_STAGES.filter((stage) => stage !== goal.stage).map((stage) => ({
              label: t("goal.moveTo", { stage: stage === "COMPLETED" ? gt(kind, "done") : t(`stage.${stage}` as Parameters<typeof t>[0]) }),
              onSelect: () => onMove(stage),
            })),
            { label: t("common.delete"), onSelect: onDelete, danger: true },
          ]}
        />
      </div>
      <p className="task__meta">
        {area ? <span className="task__area"><span className="dot" style={{ background: area.barColor }} aria-hidden="true" />{areaDisplayName(area, (name) => t("area.archivedSuffix", { name }))}</span> : null}
        <span>{t(`difficulty.${goal.difficulty}` as Parameters<typeof t>[0])}</span>
        <span className="stage-chip" data-stage={goal.stage}>
          {done ? <Medal size={14} aria-hidden="true" /> : null}
          {goal.stage === "COMPLETED" ? gt(kind, "done") : t(`stage.${goal.stage}` as Parameters<typeof t>[0])}
        </span>
      </p>
      {goal.description ? <p className="goal__desc">{goal.description}</p> : null}
      <GoalProgress goal={goal} />
      <Objectives tasks={tasks} busyId={taskBusyId} onToggle={onToggleTask} onAdd={onAddObjective} />
      <p className="task__meta"><GoalDeadline goal={goal} today={today} /></p>
      <p className="task__reward">{goalRewardText(goal.reward)}</p>
      {done ? (
        <div className="goal__foot">
          {goal.doneAt ? <span className="muted">{gt(kind, "completedOn", { date: formatDay(new Date(goal.doneAt)) })}</span> : null}
          <button type="button" className="button button--ghost" disabled={busy} onClick={onReopen}>{gt(kind, "reopen")}</button>
        </div>
      ) : (
        <button type="button" className="button button--primary goal__button" disabled={busy} onClick={onComplete}>
          {gt(kind, "complete")}
        </button>
      )}
    </li>
  );
}
