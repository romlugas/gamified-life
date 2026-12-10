"use client";

import { useId, useState, type FormEvent } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import { areaDisplayName, selectableAreas, DIFFICULTIES, difficultyPct, parseAmount, type Difficulty } from "@/lib/game-ui";
import { GOAL_CREATE_STAGES, defaultGoalExp, dueDay, previewGoal, type GoalKind, type GoalStage } from "@/lib/task-ui";
import { createQuestAction, updateQuestAction } from "@/server/actions/quests";
import { createSkillAction, updateSkillAction } from "@/server/actions/skills";
import type { AreaRef } from "../habits/HabitRow";
import { Modal } from "../ui/Modal";
import { gt, type GoalView } from "./goal-kind";

const MAX = 100_000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Create / edit form of a quest or a skill (screens.md section 13). */
export function GoalForm({
  kind, open, goal, areas, onClose,
}: { kind: GoalKind; open: boolean; goal: GoalView | null; areas: AreaRef[]; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title={goal ? gt(kind, "form.editTitle") : gt(kind, "form.newTitle")}>
      {open ? <GoalFormBody kind={kind} goal={goal} areas={areas} onClose={onClose} /> : null}
    </Modal>
  );
}

function GoalFormBody({ kind, goal, areas, onClose }: { kind: GoalKind; goal: GoalView | null; areas: AreaRef[]; onClose: () => void }) {
  const ids = { title: useId(), desc: useId(), stage: useId(), deadline: useId(), exp: useId(), area: useId() };
  const [title, setTitle] = useState(goal?.title ?? "");
  const [description, setDescription] = useState(goal?.description ?? "");
  const [stage, setStage] = useState<GoalStage>("ADVANCING");
  const [deadline, setDeadline] = useState(dueDay(goal?.deadline ?? null) ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>(goal?.difficulty ?? "NORMAL");
  const [exp, setExp] = useState(String(goal?.exp ?? defaultGoalExp(kind)));
  const [areaId, setAreaId] = useState(goal?.lifeAreaId ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const expValue = parseAmount(exp, MAX);
  const preview = expValue !== null ? previewGoal(kind, difficulty, expValue) : null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = t("form.error.required");
    else if (title.trim().length > 200) next.title = t("form.error.tooLong", { max: 200 });
    if (description.trim().length > 5000) next.description = t("form.error.tooLong", { max: 5000 });
    if (expValue === null) next.exp = t("form.error.amount");
    if (deadline && !DATE.test(deadline)) next.deadline = t("form.error.invalid");
    setErrors(next);
    if (Object.keys(next).length > 0 || expValue === null) return;

    setBusy(true);
    const common = { title: title.trim(), description: description.trim(), deadline: deadline || null, difficulty, lifeAreaId: areaId || null };
    const expField = kind === "quest" ? { questExp: expValue } : { skillExp: expValue };
    const createStage = stage as "CAPTURE" | "QUEUED" | "ADVANCING";
    let result: { ok: boolean; error?: { fieldErrors?: Record<string, string[]> } };
    if (kind === "quest") {
      const payload = { ...common, ...expField };
      result = goal
        ? await runAction((input: typeof payload) => updateQuestAction(goal.id, input), payload)
        : await runAction(createQuestAction, { ...payload, stage: createStage });
    } else {
      const payload = { ...common, ...expField };
      result = goal
        ? await runAction((input: typeof payload) => updateSkillAction(goal.id, input), payload)
        : await runAction(createSkillAction, { ...payload, stage: createStage });
    }
    setBusy(false);
    if (result.ok) onClose();
    else if (result.error?.fieldErrors) {
      setErrors(Object.fromEntries(Object.keys(result.error.fieldErrors).map((key) => [key === "questExp" || key === "skillExp" ? "exp" : key, t("form.error.invalid")])));
    }
  }

  const err = (key: string) => (errors[key] ? { "aria-invalid": true, "aria-describedby": `${ids.title}-${key}-err` } : {});
  const errorText = (key: string) => (errors[key] ? <p className="field__error" id={`${ids.title}-${key}-err`}>{errors[key]}</p> : null);

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor={ids.title}>{t("goal.form.title")} *</label>
        <input id={ids.title} value={title} maxLength={200} autoFocus onChange={(e) => setTitle(e.target.value)} {...err("title")} />
        {errorText("title")}
      </div>
      <div className="field">
        <label htmlFor={ids.desc}>{t("goal.form.description")}</label>
        <textarea id={ids.desc} rows={3} value={description} maxLength={5000} onChange={(e) => setDescription(e.target.value)} {...err("description")} />
        {errorText("description")}
      </div>
      {!goal ? (
        <div className="field">
          <label htmlFor={ids.stage}>{t("goal.form.stage")}</label>
          <select id={ids.stage} value={stage} onChange={(e) => setStage(e.target.value as GoalStage)}>
            {GOAL_CREATE_STAGES.map((value) => <option key={value} value={value}>{t(`stage.${value}` as Parameters<typeof t>[0])}</option>)}
          </select>
        </div>
      ) : null}
      <div className="field-row">
        <div className="field">
          <label htmlFor={ids.deadline}>{t("goal.form.deadline")}</label>
          <input id={ids.deadline} type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} {...err("deadline")} />
          {errorText("deadline")}
        </div>
        <div className="field">
          <label htmlFor={ids.exp}>{t("goal.form.exp")}</label>
          <input id={ids.exp} inputMode="numeric" value={exp} onChange={(e) => setExp(e.target.value)} {...err("exp")} />
          {errorText("exp")}
        </div>
      </div>
      <fieldset className="field field--set">
        <legend>{t("goal.form.difficulty")}</legend>
        <div className="difficulty">
          {DIFFICULTIES.map((value) => (
            <label key={value} className="difficulty__option">
              <input type="radio" name="goal-difficulty" value={value} checked={difficulty === value} onChange={() => setDifficulty(value)} />
              <span>{t(`difficulty.${value}` as Parameters<typeof t>[0])} <span className="muted">×{formatNumber(difficultyPct(value) / 100)}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor={ids.area}>{t("goal.form.area")}</label>
        <select id={ids.area} value={areaId} onChange={(e) => setAreaId(e.target.value)}>
          <option value="">{t("goal.form.noArea")}</option>
          {selectableAreas(areas, goal?.lifeAreaId).map((a) => <option key={a.id} value={a.id}>{areaDisplayName(a, (name) => t("area.archivedSuffix", { name }))}</option>)}
        </select>
      </div>
      <div className="preview" aria-live="polite">
        {preview ? (
          <p>{t("goal.form.preview", { exp: formatNumber(preview.exp), gold: formatNumber(preview.gold), points: formatNumber(preview.statPoints) })}</p>
        ) : (
          <p className="muted">{t("task.form.previewNone")}</p>
        )}
      </div>
      <div className="modal__actions">
        <button type="button" className="button button--secondary" onClick={onClose}>{t("common.cancel")}</button>
        <button type="submit" className="button button--primary" disabled={busy}>{goal ? t("common.save") : t("common.create")}</button>
      </div>
    </form>
  );
}
