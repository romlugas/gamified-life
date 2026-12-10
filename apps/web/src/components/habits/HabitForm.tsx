"use client";

import { useId, useState, type FormEvent } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import {
  DEFAULT_COLOR, DIFFICULTIES, HEX_COLOR, difficultyPct, parseAmount, previewHabit, type Difficulty,
} from "@/lib/game-ui";
import { createHabitAction, updateHabitAction } from "@/server/actions/habits";
import type { HabitDto } from "@/server/services/habits";
import { Modal } from "../ui/Modal";
import { ColorPicker } from "../ui/Pickers";
import type { AreaRef } from "./HabitRow";

const MAX = 100_000;

/** Create / edit form of a habit (screens.md section 13). The reward preview uses the engine functions. */
export function HabitForm({
  open, habit, areas, defaultAreaId, onClose,
}: {
  open: boolean; habit: HabitDto | null; areas: AreaRef[]; defaultAreaId?: string | null; onClose: () => void;
}) {
  // Remount the body on each opening so the fields start from the habit being edited.
  return (
    <Modal open={open} onClose={onClose} title={habit ? t("habit.form.editTitle") : t("habit.form.newTitle")}>
      {open ? <HabitFormBody habit={habit} areas={areas} defaultAreaId={defaultAreaId ?? null} onClose={onClose} /> : null}
    </Modal>
  );
}

function HabitFormBody({
  habit, areas, defaultAreaId, onClose,
}: { habit: HabitDto | null; areas: AreaRef[]; defaultAreaId: string | null; onClose: () => void }) {
  const ids = { name: useId(), area: useId(), exp: useId(), gold: useId() };
  const [name, setName] = useState(habit?.name ?? "");
  const [areaId, setAreaId] = useState<string>(habit?.lifeAreaId ?? defaultAreaId ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>((habit?.difficulty as Difficulty) ?? "NORMAL");
  const [exp, setExp] = useState(String(habit?.habitExp ?? 50));
  const [gold, setGold] = useState(String(habit?.habitGold ?? 5));
  const [repeatable, setRepeatable] = useState(habit?.repeatable ?? false);
  const [color, setColor] = useState(habit?.color ?? DEFAULT_COLOR);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const expValue = parseAmount(exp, MAX);
  const goldValue = parseAmount(gold, MAX);
  const preview = expValue !== null && goldValue !== null ? previewHabit(difficulty, expValue, goldValue) : null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = t("form.error.required");
    else if (name.trim().length > 60) next.name = t("form.error.tooLong", { max: 60 });
    if (expValue === null) next.exp = t("form.error.amount");
    if (goldValue === null) next.gold = t("form.error.amount");
    if (!HEX_COLOR.test(color)) next.color = t("form.error.color");
    setErrors(next);
    if (Object.keys(next).length > 0 || expValue === null || goldValue === null) return;

    setBusy(true);
    const payload = {
      name: name.trim(), lifeAreaId: areaId || null, difficulty, habitExp: expValue, habitGold: goldValue, repeatable, color,
    };
    const result = habit
      ? await runAction((input: typeof payload) => updateHabitAction(habit.id, input), payload)
      : await runAction(createHabitAction, payload);
    setBusy(false);
    if (result.ok) onClose();
    else if (result.error.fieldErrors) {
      setErrors(Object.fromEntries(Object.keys(result.error.fieldErrors).map((key) => [fieldKey(key), t("form.error.invalid")])));
    }
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor={ids.name}>{t("form.name")} *</label>
        <input id={ids.name} value={name} maxLength={80} autoFocus onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${ids.name}-err` : undefined} />
        {errors.name ? <p className="field__error" id={`${ids.name}-err`}>{errors.name}</p> : null}
      </div>
      <div className="field">
        <label htmlFor={ids.area}>{t("habit.form.area")}</label>
        <select id={ids.area} value={areaId} onChange={(e) => setAreaId(e.target.value)}>
          <option value="">{t("habit.form.noArea")}</option>
          {areas
            .filter((area) => !area.archived || area.id === habit?.lifeAreaId)
            .map((area) => (
              <option key={area.id} value={area.id}>{area.archived ? t("area.archivedSuffix", { name: area.name }) : area.name}</option>
            ))}
        </select>
      </div>
      <fieldset className="field field--set">
        <legend>{t("habit.form.difficulty")}</legend>
        <div className="difficulty">
          {DIFFICULTIES.map((value) => (
            <label key={value} className="difficulty__option">
              <input type="radio" name="difficulty" value={value} checked={difficulty === value} onChange={() => setDifficulty(value)} />
              <span>{t(`difficulty.${value}` as Parameters<typeof t>[0])} <span className="muted">×{formatNumber(difficultyPct(value) / 100)}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field-row">
        <div className="field">
          <label htmlFor={ids.exp}>{t("habit.form.exp")}</label>
          <input id={ids.exp} inputMode="numeric" value={exp} onChange={(e) => setExp(e.target.value)}
            aria-invalid={Boolean(errors.exp)} aria-describedby={errors.exp ? `${ids.exp}-err` : undefined} />
          {errors.exp ? <p className="field__error" id={`${ids.exp}-err`}>{errors.exp}</p> : null}
        </div>
        <div className="field">
          <label htmlFor={ids.gold}>{t("habit.form.gold")}</label>
          <input id={ids.gold} inputMode="numeric" value={gold} onChange={(e) => setGold(e.target.value)}
            aria-invalid={Boolean(errors.gold)} aria-describedby={errors.gold ? `${ids.gold}-err` : undefined} />
          {errors.gold ? <p className="field__error" id={`${ids.gold}-err`}>{errors.gold}</p> : null}
        </div>
      </div>
      <label className="check">
        <input type="checkbox" checked={repeatable} onChange={(e) => setRepeatable(e.target.checked)} />
        <span>{t("habit.form.repeatable")}</span>
      </label>
      <div className="field field--set">
        <ColorPicker value={color} onChange={setColor} />
        {errors.color ? <p className="field__error">{errors.color}</p> : null}
      </div>
      <div className="preview" aria-live="polite">
        {preview ? (
          <>
            <p>{t("habit.form.preview", { exp: formatNumber(preview.first.exp), gold: formatNumber(preview.first.gold) })}</p>
            <p className="muted">
              {t("habit.form.previewMax", {
                exp: formatNumber(preview.max.exp), gold: formatNumber(preview.max.gold), days: preview.maxStreak,
              })}
            </p>
          </>
        ) : (
          <p className="muted">{t("habit.form.previewNone")}</p>
        )}
      </div>
      <div className="modal__actions">
        <button type="button" className="button button--secondary" onClick={onClose}>{t("common.cancel")}</button>
        <button type="submit" className="button button--primary" disabled={busy}>
          {habit ? t("common.save") : t("common.create")}
        </button>
      </div>
    </form>
  );
}

function fieldKey(key: string): string {
  if (key === "habitExp") return "exp";
  if (key === "habitGold") return "gold";
  return key;
}
