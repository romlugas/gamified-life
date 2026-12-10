"use client";

import { t } from "@/i18n/fr";
import { formatDay } from "@/lib/format";
import { TASK_STAGES, type TaskStage } from "@/lib/task-ui";
import type { TaskDto } from "@/server/services/tasks";
import { ActionMenu } from "../ui/ActionMenu";
import { AreaDot, DueLabel, SubTaskCount, taskRewardText } from "./task-meta";

export interface TaskItemProps {
  task: TaskDto;
  area: { name: string; barColor: string } | undefined;
  questName?: string;
  skillName?: string;
  today: string;
  busy: boolean;
  onOpen: () => void;
  onComplete: () => void;
  onToggle: () => void;
  onMove: (stage: TaskStage) => void;
  onEdit: () => void;
  onDelete: () => void;
}

function TaskMenu({ task, onMove, onEdit, onDelete }: TaskItemProps) {
  return (
    <ActionMenu
      label={t("task.menu", { name: task.title })}
      actions={[
        { label: t("common.edit"), onSelect: onEdit },
        ...TASK_STAGES.filter((stage) => stage !== task.stage).map((stage) => ({
          label: t("task.moveTo", { stage: t(`stage.${stage}` as Parameters<typeof t>[0]) }),
          onSelect: () => onMove(stage),
        })),
        { label: t("common.delete"), onSelect: onDelete, danger: true },
      ]}
    />
  );
}

function Links({ questName, skillName }: Pick<TaskItemProps, "questName" | "skillName">) {
  return (
    <>
      {questName ? <span className="task__link">{t("task.quest", { name: questName })}</span> : null}
      {skillName ? <span className="task__link">{t("task.skill", { name: skillName })}</span> : null}
    </>
  );
}

/** A card of the board. Only "En cours" cards show the Terminer button; the others use the menu or a drag. */
export function TaskCard(props: TaskItemProps) {
  const { task, area, today, busy, onOpen, onComplete } = props;
  const done = task.stage === "COMPLETED";
  return (
    <li
      className="task-card"
      data-done={done ? "true" : undefined}
      data-busy={busy ? "true" : undefined}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.effectAllowed = "move";
      }}
    >
      <button type="button" className="task-card__title" onClick={onOpen}>{task.title}</button>
      <p className="task__meta">
        <AreaDot area={area} />
        <span>{t(`taskDifficulty.${task.difficulty}` as Parameters<typeof t>[0])}</span>
      </p>
      <p className="task__meta">
        <DueLabel task={task} today={today} />
        <SubTaskCount task={task} />
        <Links {...props} />
      </p>
      {done && task.completedAt ? (
        <p className="task__meta">{t("task.completedOn", { date: formatDay(new Date(task.completedAt)) })}</p>
      ) : null}
      <div className="task-card__foot">
        <span className="task__reward">{taskRewardText(task)}</span>
        {task.stage === "ADVANCING" ? (
          <button type="button" className="button button--primary" disabled={busy} onClick={onComplete}
            aria-label={t("task.completeLabel", { name: task.title })}>
            {t("task.complete")}
          </button>
        ) : null}
        <TaskMenu {...props} />
      </div>
    </li>
  );
}

/** A row of the list view: the whole left column is the 44 px checkbox. */
export function TaskRow(props: TaskItemProps) {
  const { task, area, today, busy, onOpen, onToggle } = props;
  const done = task.stage === "COMPLETED";
  return (
    <li className="task-row" data-done={done ? "true" : undefined}>
      <label className="task-row__check">
        <input type="checkbox" checked={done} disabled={busy} onChange={onToggle}
          aria-label={t("task.checkLabel", { name: task.title })} />
      </label>
      <div className="task-row__main">
        <button type="button" className="task-card__title" onClick={onOpen}>{task.title}</button>
        <p className="task__meta">
          <AreaDot area={area} />
          <span>{t(`taskDifficulty.${task.difficulty}` as Parameters<typeof t>[0])}</span>
          <span>{t(`stage.${task.stage}` as Parameters<typeof t>[0])}</span>
          <SubTaskCount task={task} />
        </p>
        <p className="task__meta">
          <DueLabel task={task} today={today} />
          <Links {...props} />
          <span className="task__reward">{taskRewardText(task)}</span>
        </p>
      </div>
      <TaskMenu {...props} />
    </li>
  );
}
