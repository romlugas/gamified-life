"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatDate, formatNumber } from "@/lib/format";
import { dayToDate } from "@/lib/game-ui";
import { TASK_STAGES, dueDay, moveId, taskDifficultyPct, type TaskStage } from "@/lib/task-ui";
import {
  createSubTaskAction, deleteSubTaskAction, reorderSubTasksAction, toggleSubTaskAction,
} from "@/server/actions/tasks";
import type { TaskDto } from "@/server/services/tasks";
import { Modal } from "../ui/Modal";
import { AreaDot, DueLabel, taskRewardText } from "./task-meta";

/** Task detail (right panel on desktop, full screen on phone): stage, facts, checklist, reward, complete button. */
export function TaskDetail({
  task, area, questName, skillName, rewardName, today, busy, onClose, onEdit, onMove, onComplete,
}: {
  task: TaskDto | null;
  area: { name: string; barColor: string } | undefined;
  questName?: string; skillName?: string; rewardName?: string;
  today: string; busy: boolean;
  onClose: () => void; onEdit: () => void;
  onMove: (stage: TaskStage) => void; onComplete: () => void;
}) {
  return (
    <Modal open={task !== null} onClose={onClose} title={task?.title ?? t("task.detail.title")} variant="panel">
      {task ? (
        <DetailBody task={task} area={area} questName={questName} skillName={skillName} rewardName={rewardName}
          today={today} busy={busy} onEdit={onEdit} onMove={onMove} onComplete={onComplete} />
      ) : null}
    </Modal>
  );
}

function DetailBody({
  task, area, questName, skillName, rewardName, today, busy, onEdit, onMove, onComplete,
}: {
  task: TaskDto; area: { name: string; barColor: string } | undefined; questName?: string; skillName?: string; rewardName?: string;
  today: string; busy: boolean; onEdit: () => void; onMove: (stage: TaskStage) => void; onComplete: () => void;
}) {
  const stageId = useId();
  const subId = useId();
  const [draft, setDraft] = useState("");
  const [working, setWorking] = useState(false);
  const done = task.stage === "COMPLETED";
  const due = dueDay(task.due);

  async function mutate<I, D>(action: (input: I) => Promise<import("@/server/actions/result").ActionResult<D>>, input: I) {
    setWorking(true);
    try {
      return await runAction(action, input);
    } finally {
      setWorking(false);
    }
  }

  async function addSubTask(event: FormEvent) {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    const result = await mutate(createSubTaskAction, { taskId: task.id, title });
    if (result.ok) setDraft("");
  }

  const ids = task.subTasks.map((s) => s.id);

  return (
    <div className="detail">
      <div className="field">
        <label htmlFor={stageId}>{t("task.detail.stage")}</label>
        <select id={stageId} value={task.stage} disabled={busy} onChange={(e) => onMove(e.target.value as TaskStage)}>
          {TASK_STAGES.map((stage) => (
            <option key={stage} value={stage}>{t(`stage.${stage}` as Parameters<typeof t>[0])}</option>
          ))}
        </select>
      </div>
      <p className="task__meta">
        <AreaDot area={area} />
        <span>{t(`taskDifficulty.${task.difficulty}` as Parameters<typeof t>[0])} <span className="muted">×{formatNumber(taskDifficultyPct(task.difficulty) / 100)}</span></span>
        <span>{formatNumber(task.taskExp)} EXP</span>
      </p>
      <p className="task__meta">
        {due ? (
          done ? <span>{t("task.due.on", { date: formatDate(dayToDate(due)) })}</span> : <DueLabel task={task} today={today} />
        ) : null}
        {questName ? <span className="task__link">{t("task.quest", { name: questName })}</span> : null}
        {skillName ? <span className="task__link">{t("task.skill", { name: skillName })}</span> : null}
      </p>
      {rewardName ? <p className="task__meta">{t("task.form.reward")} : {rewardName}</p> : null}
      <p className="detail__notes">{task.notes || <span className="muted">{t("task.detail.noNotes")}</span>}</p>

      <section aria-labelledby={`${subId}-h`}>
        <h3 className="detail__sub" id={`${subId}-h`}>
          {t("task.detail.subtasks")}
          {task.subTaskCount > 0 ? <span className="muted"> · {task.subTasksDone}/{task.subTaskCount}</span> : null}
        </h3>
        {task.subTasks.length === 0 ? <p className="muted">{t("task.detail.noSubtasks")}</p> : (
          <ul className="checklist checklist--edit">
            {task.subTasks.map((sub, index) => (
              <li key={sub.id} data-done={sub.done ? "true" : undefined}>
                <label className="subtask__check">
                  <input type="checkbox" checked={sub.done} disabled={working}
                    aria-label={t("task.detail.subtaskToggle", { name: sub.title })}
                    onChange={() => void mutate(toggleSubTaskAction, { id: sub.id })} />
                  <span>{sub.title}</span>
                </label>
                <button type="button" className="icon-button" disabled={working || index === 0}
                  aria-label={t("task.detail.subtaskUp", { name: sub.title })}
                  onClick={() => { const next = moveId(ids, index, -1); if (next) void mutate(reorderSubTasksAction, { taskId: task.id, ids: next }); }}>
                  <ArrowUp size={18} aria-hidden="true" />
                </button>
                <button type="button" className="icon-button" disabled={working || index === ids.length - 1}
                  aria-label={t("task.detail.subtaskDown", { name: sub.title })}
                  onClick={() => { const next = moveId(ids, index, 1); if (next) void mutate(reorderSubTasksAction, { taskId: task.id, ids: next }); }}>
                  <ArrowDown size={18} aria-hidden="true" />
                </button>
                <button type="button" className="icon-button" disabled={working}
                  aria-label={t("task.detail.subtaskDelete", { name: sub.title })}
                  onClick={() => void mutate(deleteSubTaskAction, sub.id)}>
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="inline-add" onSubmit={addSubTask}>
          <label htmlFor={`${subId}-new`} className="sr-only">{t("task.form.subtaskNew")}</label>
          <input id={`${subId}-new`} value={draft} maxLength={200} placeholder={t("task.form.subtaskNew")} onChange={(e) => setDraft(e.target.value)} />
          <button type="submit" className="icon-button" disabled={working || !draft.trim()} aria-label={t("task.form.subtaskAdd")}>
            <Plus size={20} aria-hidden="true" />
          </button>
        </form>
        <p className="field__note muted">{t("task.form.subtaskHelp")}</p>
      </section>

      <div className="modal__actions">
        <button type="button" className="button button--secondary" onClick={onEdit}>{t("task.detail.edit")}</button>
        {done ? (
          <button type="button" className="button button--primary" disabled={busy} onClick={() => onMove("ADVANCING")}>{t("task.reopen.button")}</button>
        ) : (
          <button type="button" className="button button--primary" disabled={busy} onClick={onComplete}>
            {t("task.detail.completeWith", { reward: taskRewardText(task) })}
          </button>
        )}
      </div>
    </div>
  );
}
