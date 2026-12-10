"use client";

import { Plus } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { areaDisplayName } from "@/lib/game-ui";
import { formatDay, formatNumber } from "@/lib/format";
import { GOAL_STAGES, type GoalKind, type GoalStage } from "@/lib/task-ui";
import { createTaskAction } from "@/server/actions/tasks";
import type { TaskDto } from "@/server/services/tasks";
import { Modal } from "../ui/Modal";
import { gt, goalRewardText, type GoalView } from "./goal-kind";
import { GoalDeadline, GoalProgress } from "./GoalCard";

/** Quest or skill detail: description, stage, linked tasks (they complete from here), add a linked task, reward. */
export function GoalDetail({
  kind, goal, area, tasks, today, busy, taskBusyId, areaNames, onClose, onEdit, onMove, onComplete, onReopen, onToggleTask,
}: {
  kind: GoalKind; goal: GoalView | null; area: { name: string; barColor: string } | undefined; tasks: TaskDto[]; today: string;
  busy: boolean; taskBusyId: string | null; areaNames: Record<string, string>;
  onClose: () => void; onEdit: () => void; onMove: (stage: GoalStage) => void; onComplete: () => void; onReopen: () => void;
  onToggleTask: (task: TaskDto) => void;
}) {
  return (
    <Modal open={goal !== null} onClose={onClose} title={goal?.title ?? gt(kind, "detail.title")} variant="panel">
      {goal ? (
        <Body kind={kind} goal={goal} area={area} tasks={tasks} today={today} busy={busy} taskBusyId={taskBusyId} areaNames={areaNames}
          onEdit={onEdit} onMove={onMove} onComplete={onComplete} onReopen={onReopen} onToggleTask={onToggleTask} />
      ) : null}
    </Modal>
  );
}

function Body({
  kind, goal, area, tasks, today, busy, taskBusyId, areaNames, onEdit, onMove, onComplete, onReopen, onToggleTask,
}: {
  kind: GoalKind; goal: GoalView; area: { name: string; barColor: string } | undefined; tasks: TaskDto[]; today: string;
  busy: boolean; taskBusyId: string | null; areaNames: Record<string, string>;
  onEdit: () => void; onMove: (stage: GoalStage) => void; onComplete: () => void; onReopen: () => void; onToggleTask: (task: TaskDto) => void;
}) {
  const stageId = useId();
  const addId = useId();
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const done = goal.stage === "COMPLETED";

  async function addTask(event: FormEvent) {
    event.preventDefault();
    const title = draft.trim();
    if (!title || adding) return;
    setAdding(true);
    const link = kind === "quest" ? { questId: goal.id } : { skillId: goal.id };
    const result = await runAction(createTaskAction, { title: title.slice(0, 200), stage: "ADVANCING", lifeAreaId: goal.lifeAreaId, ...link }, { context: { areaNames } });
    setAdding(false);
    if (result.ok) setDraft("");
  }

  return (
    <div className="detail">
      <div className="field">
        <label htmlFor={stageId}>{t("goal.detail.stage")}</label>
        <select id={stageId} value={goal.stage} disabled={busy} onChange={(e) => onMove(e.target.value as GoalStage)}>
          {GOAL_STAGES.map((stage) => (
            <option key={stage} value={stage}>{stage === "COMPLETED" ? gt(kind, "done") : t(`stage.${stage}` as Parameters<typeof t>[0])}</option>
          ))}
        </select>
      </div>
      <p className="task__meta">
        {area ? <span className="task__area"><span className="dot" style={{ background: area.barColor }} aria-hidden="true" />{areaDisplayName(area, (name) => t("area.archivedSuffix", { name }))}</span> : null}
        <span>{t(`difficulty.${goal.difficulty}` as Parameters<typeof t>[0])}</span>
        <span>{formatNumber(goal.exp)} EXP</span>
        <GoalDeadline goal={goal} today={today} />
      </p>
      <p className="detail__notes">{goal.description || <span className="muted">{t("goal.detail.noDescription")}</span>}</p>
      <GoalProgress goal={goal} />

      <section aria-labelledby={`${addId}-h`}>
        <h3 className="detail__sub" id={`${addId}-h`}>{t("goal.detail.tasks")}</h3>
        {tasks.length === 0 ? <p className="muted">{t("goal.detail.noTasks")}</p> : (
          <ul className="checklist checklist--edit">
            {tasks.map((task) => (
              <li key={task.id} data-done={task.stage === "COMPLETED" ? "true" : undefined}>
                <label className="subtask__check">
                  <input type="checkbox" checked={task.stage === "COMPLETED"} disabled={taskBusyId === task.id}
                    aria-label={t("goal.detail.taskToggle", { name: task.title })} onChange={() => onToggleTask(task)} />
                  <span>{task.title}</span>
                </label>
                <span className="muted task__reward">{t("task.reward", { exp: formatNumber(task.reward.exp), gold: formatNumber(task.reward.gold) })}</span>
              </li>
            ))}
          </ul>
        )}
        <form className="inline-add" onSubmit={addTask}>
          <label htmlFor={addId} className="sr-only">{t("goal.detail.addTaskLabel")}</label>
          <input id={addId} value={draft} maxLength={200} placeholder={t("goal.detail.addTask")} onChange={(e) => setDraft(e.target.value)} />
          <button type="submit" className="icon-button" disabled={adding || !draft.trim()} aria-label={t("goal.detail.addTaskButton")}>
            <Plus size={20} aria-hidden="true" />
          </button>
        </form>
      </section>

      <p className="task__reward">{t("goal.rewardLabel", { reward: goalRewardText(goal.reward) })}</p>
      {done && goal.doneAt ? <p className="muted">{gt(kind, "completedOn", { date: formatDay(new Date(goal.doneAt)) })}</p> : null}
      <div className="modal__actions">
        <button type="button" className="button button--secondary" onClick={onEdit}>{t("goal.detail.edit")}</button>
        {done ? (
          <button type="button" className="button button--primary" disabled={busy} onClick={onReopen}>{gt(kind, "reopen")}</button>
        ) : (
          <button type="button" className="button button--primary" disabled={busy} onClick={onComplete}>{gt(kind, "complete")}</button>
        )}
      </div>
    </div>
  );
}
