"use client";

import { Plus, X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import { areaDisplayName, parseAmount, selectableAreas } from "@/lib/game-ui";
import {
  DEFAULT_TASK_EXP, TASK_CREATE_STAGES, TASK_DIFFICULTIES, dueDay, previewTask, taskDifficultyPct,
  type TaskDifficulty, type TaskStage,
} from "@/lib/task-ui";
import { createTaskAction, updateTaskAction } from "@/server/actions/tasks";
import type { TaskDto } from "@/server/services/tasks";
import { Modal } from "../ui/Modal";
import type { AreaRef } from "../habits/HabitRow";
import type { NamedRef } from "./task-meta";

const MAX = 100_000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export interface TaskFormDefaults {
  stage?: TaskStage;
  questId?: string | null;
  skillId?: string | null;
}

/** Create / edit form of a task (screens.md sections 5 and 13). */
export function TaskForm({
  open, task, defaults, areas, quests, skills, rewards, onClose,
}: {
  open: boolean; task: TaskDto | null; defaults?: TaskFormDefaults; areas: AreaRef[];
  quests: NamedRef[]; skills: NamedRef[]; rewards: NamedRef[]; onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={task ? t("task.form.editTitle") : t("task.form.newTitle")}>
      {open ? <TaskFormBody task={task} defaults={defaults} areas={areas} quests={quests} skills={skills} rewards={rewards} onClose={onClose} /> : null}
    </Modal>
  );
}

function TaskFormBody({
  task, defaults, areas, quests, skills, rewards, onClose,
}: {
  task: TaskDto | null; defaults?: TaskFormDefaults; areas: AreaRef[]; quests: NamedRef[]; skills: NamedRef[];
  rewards: NamedRef[]; onClose: () => void;
}) {
  const ids = { title: useId(), notes: useId(), stage: useId(), exp: useId(), due: useId(), area: useId(), quest: useId(), skill: useId(), reward: useId(), sub: useId() };
  const [title, setTitle] = useState(task?.title ?? "");
  const [notes, setNotes] = useState(task?.notes ?? "");
  const [stage, setStage] = useState<TaskStage>(defaults?.stage && defaults.stage !== "COMPLETED" ? defaults.stage : "CAPTURE");
  const [difficulty, setDifficulty] = useState<TaskDifficulty>(task?.difficulty ?? "MEDIUM");
  const [exp, setExp] = useState(String(task?.taskExp ?? DEFAULT_TASK_EXP));
  const [due, setDue] = useState(dueDay(task?.due ?? null) ?? "");
  const [areaId, setAreaId] = useState(task?.lifeAreaId ?? "");
  const [questId, setQuestId] = useState(task ? (task.questId ?? "") : (defaults?.questId ?? ""));
  const [skillId, setSkillId] = useState(task ? (task.skillId ?? "") : (defaults?.skillId ?? ""));
  const [rewardId, setRewardId] = useState(task?.customRewardId ?? "");
  const [subTasks, setSubTasks] = useState<string[]>([]);
  const [subDraft, setSubDraft] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const expValue = parseAmount(exp, MAX);
  const preview = expValue !== null ? previewTask(difficulty, expValue) : null;

  function addSubTask() {
    const value = subDraft.trim();
    if (!value) return;
    setSubTasks((list) => [...list, value.slice(0, 200)]);
    setSubDraft("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = t("form.error.required");
    else if (title.trim().length > 200) next.title = t("form.error.tooLong", { max: 200 });
    if (notes.trim().length > 5000) next.notes = t("form.error.tooLong", { max: 5000 });
    if (expValue === null) next.exp = t("form.error.amount");
    if (due && !DATE.test(due)) next.due = t("form.error.invalid");
    setErrors(next);
    if (Object.keys(next).length > 0 || expValue === null) return;

    setBusy(true);
    const common = {
      title: title.trim(), notes: notes.trim(), difficulty, taskExp: expValue, due: due || null,
      lifeAreaId: areaId || null, questId: questId || null, skillId: skillId || null, customRewardId: rewardId || null,
    };
    const pending = subDraft.trim() ? [...subTasks, subDraft.trim().slice(0, 200)] : subTasks;
    const result = task
      ? await runAction((input: typeof common) => updateTaskAction(task.id, input), common)
      : await runAction(createTaskAction, { ...common, stage: stage as "CAPTURE" | "PENDING" | "ADVANCING", subTasks: pending });
    setBusy(false);
    if (result.ok) onClose();
    else if (result.error.fieldErrors) {
      setErrors(Object.fromEntries(Object.keys(result.error.fieldErrors).map((key) => [fieldKey(key), t("form.error.invalid")])));
    }
  }

  const err = (key: string) => (errors[key] ? { "aria-invalid": true, "aria-describedby": `${ids.title}-${key}-err` } : {});
  const errorText = (key: string) => (errors[key] ? <p className="field__error" id={`${ids.title}-${key}-err`}>{errors[key]}</p> : null);

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor={ids.title}>{t("task.form.title")} *</label>
        <input id={ids.title} value={title} maxLength={200} autoFocus onChange={(e) => setTitle(e.target.value)} {...err("title")} />
        {errorText("title")}
      </div>
      <div className="field">
        <label htmlFor={ids.notes}>{t("task.form.notes")}</label>
        <textarea id={ids.notes} rows={3} value={notes} maxLength={5000} onChange={(e) => setNotes(e.target.value)} {...err("notes")} />
        {errorText("notes")}
      </div>
      {!task ? (
        <div className="field">
          <label htmlFor={ids.stage}>{t("task.form.stage")}</label>
          <select id={ids.stage} value={stage} onChange={(e) => setStage(e.target.value as TaskStage)}>
            {TASK_CREATE_STAGES.map((value) => (
              <option key={value} value={value}>{t(`stage.${value}` as Parameters<typeof t>[0])}</option>
            ))}
          </select>
        </div>
      ) : null}
      <fieldset className="field field--set">
        <legend>{t("task.form.difficulty")}</legend>
        <div className="difficulty">
          {TASK_DIFFICULTIES.map((value) => (
            <label key={value} className="difficulty__option">
              <input type="radio" name="task-difficulty" value={value} checked={difficulty === value} onChange={() => setDifficulty(value)} />
              <span>{t(`taskDifficulty.${value}` as Parameters<typeof t>[0])} <span className="muted">×{formatNumber(taskDifficultyPct(value) / 100)}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field-row">
        <div className="field">
          <label htmlFor={ids.exp}>{t("task.form.exp")}</label>
          <input id={ids.exp} inputMode="numeric" value={exp} onChange={(e) => setExp(e.target.value)} {...err("exp")} />
          {errorText("exp")}
        </div>
        <div className="field">
          <label htmlFor={ids.due}>{t("task.form.due")}</label>
          <input id={ids.due} type="date" value={due} onChange={(e) => setDue(e.target.value)} {...err("due")} />
          {errorText("due")}
        </div>
      </div>
      <div className="field">
        <label htmlFor={ids.area}>{t("task.form.area")}</label>
        <select id={ids.area} value={areaId} onChange={(e) => setAreaId(e.target.value)}>
          <option value="">{t("task.form.noneF")}</option>
          {selectableAreas(areas, task?.lifeAreaId).map((a) => <option key={a.id} value={a.id}>{areaDisplayName(a, (name) => t("area.archivedSuffix", { name }))}</option>)}
        </select>
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor={ids.quest}>{t("task.form.quest")}</label>
          <select id={ids.quest} value={questId} onChange={(e) => setQuestId(e.target.value)}>
            <option value="">{t("task.form.noneF")}</option>
            {quests.map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor={ids.skill}>{t("task.form.skill")}</label>
          <select id={ids.skill} value={skillId} onChange={(e) => setSkillId(e.target.value)}>
            <option value="">{t("task.form.none")}</option>
            {skills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor={ids.reward}>{t("task.form.reward")}</label>
        <select id={ids.reward} value={rewardId} onChange={(e) => setRewardId(e.target.value)} aria-describedby={`${ids.reward}-help`}>
          <option value="">{t("task.form.noneF")}</option>
          {rewards.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <p className="field__note muted" id={`${ids.reward}-help`}>{t("task.form.rewardHelp")}</p>
      </div>
      {!task ? (
        <fieldset className="field field--set">
          <legend>{t("task.form.subtasks")}</legend>
          <p className="field__note muted">{t("task.form.subtaskHelp")}</p>
          {subTasks.length > 0 ? (
            <ul className="checklist">
              {subTasks.map((name, index) => (
                <li key={`${index}-${name}`}>
                  <span className="grow">{name}</span>
                  <button type="button" className="icon-button" aria-label={t("task.form.subtaskRemove", { name })}
                    onClick={() => setSubTasks((list) => list.filter((_, i) => i !== index))}>
                    <X size={18} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="inline-add">
            <label htmlFor={ids.sub} className="sr-only">{t("task.form.subtaskNew")}</label>
            <input id={ids.sub} value={subDraft} maxLength={200} placeholder={t("task.form.subtaskNew")}
              onChange={(e) => setSubDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSubTask(); } }} />
            <button type="button" className="icon-button" aria-label={t("task.form.subtaskAdd")} onClick={addSubTask}>
              <Plus size={20} aria-hidden="true" />
            </button>
          </div>
        </fieldset>
      ) : null}
      <div className="preview" aria-live="polite">
        {preview ? (
          <p>{t("task.form.preview", { exp: formatNumber(preview.exp), gold: formatNumber(preview.gold) })}</p>
        ) : (
          <p className="muted">{t("task.form.previewNone")}</p>
        )}
      </div>
      <div className="modal__actions">
        <button type="button" className="button button--secondary" onClick={onClose}>{t("common.cancel")}</button>
        <button type="submit" className="button button--primary" disabled={busy}>{task ? t("common.save") : t("common.create")}</button>
      </div>
    </form>
  );
}

function fieldKey(key: string): string {
  if (key === "taskExp") return "exp";
  if (key === "subTasks" || key.startsWith("subTasks.")) return "title";
  return key;
}
