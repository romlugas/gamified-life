"use client";

import { useId, useState, type FormEvent } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { DEFAULT_COLOR, HEX_COLOR } from "@/lib/game-ui";
import { createAreaAction, updateAreaAction } from "@/server/actions/areas";
import type { AreaDto } from "@/server/services/areas";
import { Modal } from "../ui/Modal";
import { ColorPicker, IconPicker } from "../ui/Pickers";

export function AreaForm({ open, area, onClose }: { open: boolean; area: AreaDto | null; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title={area ? t("area.form.editTitle") : t("area.form.newTitle")}>
      {open ? <AreaFormBody area={area} onClose={onClose} /> : null}
    </Modal>
  );
}

function AreaFormBody({ area, onClose }: { area: AreaDto | null; onClose: () => void }) {
  const ids = { name: useId(), purpose: useId() };
  const [name, setName] = useState(area?.name ?? "");
  const [purpose, setPurpose] = useState(area?.purpose ?? "");
  const [color, setColor] = useState(area?.barColor ?? DEFAULT_COLOR);
  const [icon, setIcon] = useState(area?.icon || "orbit");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = t("form.error.required");
    else if (name.trim().length > 60) next.name = t("form.error.tooLong", { max: 60 });
    if (purpose.trim().length > 500) next.purpose = t("form.error.tooLong", { max: 500 });
    if (!HEX_COLOR.test(color)) next.color = t("form.error.color");
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    const payload = { name: name.trim(), purpose: purpose.trim(), barColor: color, icon };
    const result = area
      ? await runAction((input: typeof payload) => updateAreaAction(area.id, input), payload)
      : await runAction(createAreaAction, payload);
    setBusy(false);
    if (result.ok) onClose();
    else if (result.error.fieldErrors) {
      setErrors(Object.fromEntries(Object.keys(result.error.fieldErrors).map((key) => [key === "barColor" ? "color" : key, t("form.error.invalid")])));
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
        <label htmlFor={ids.purpose}>{t("area.form.purpose")}</label>
        <textarea id={ids.purpose} rows={3} value={purpose} onChange={(e) => setPurpose(e.target.value)}
          aria-invalid={Boolean(errors.purpose)} aria-describedby={errors.purpose ? `${ids.purpose}-err` : undefined} />
        {errors.purpose ? <p className="field__error" id={`${ids.purpose}-err`}>{errors.purpose}</p> : null}
      </div>
      <div className="field field--set">
        <ColorPicker value={color} onChange={setColor} />
        {errors.color ? <p className="field__error">{errors.color}</p> : null}
      </div>
      <div className="field field--set">
        <IconPicker value={icon} onChange={setIcon} />
      </div>
      <div className="modal__actions">
        <button type="button" className="button button--secondary" onClick={onClose}>{t("common.cancel")}</button>
        <button type="submit" className="button button--primary" disabled={busy}>
          {area ? t("common.save") : t("common.create")}
        </button>
      </div>
    </form>
  );
}
