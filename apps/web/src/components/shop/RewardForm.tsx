"use client";

import { useId, useState, type FormEvent } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { parseAmount } from "@/lib/game-ui";
import { createCustomRewardAction, updateCustomRewardAction } from "@/server/actions/rewards";
import type { CustomRewardDto } from "@/server/services/rewards";
import { Modal } from "../ui/Modal";
import { IconPicker } from "../ui/Pickers";

const MAX_PRICE = 1_000_000;

/** Create / edit form of a Custom Reward: repeatable by default (screens.md section 13). */
export function RewardForm({ open, reward, onClose }: { open: boolean; reward: CustomRewardDto | null; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title={reward ? t("reward.form.editTitle") : t("reward.form.newTitle")}>
      {open ? <Body reward={reward} onClose={onClose} /> : null}
    </Modal>
  );
}

function Body({ reward, onClose }: { reward: CustomRewardDto | null; onClose: () => void }) {
  const ids = { name: useId(), desc: useId(), price: useId() };
  const [name, setName] = useState(reward?.name ?? "");
  const [description, setDescription] = useState(reward?.description ?? "");
  const [price, setPrice] = useState(String(reward?.price ?? 50));
  const [icon, setIcon] = useState(reward?.icon || "star");
  const [repeatable, setRepeatable] = useState(reward?.repeatable ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const priceValue = parseAmount(price, MAX_PRICE);
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = t("form.error.required");
    else if (name.trim().length > 60) next.name = t("form.error.tooLong", { max: 60 });
    if (priceValue === null) next.price = t("shop.form.error.price");
    if (description.trim().length > 500) next.description = t("form.error.tooLong", { max: 500 });
    setErrors(next);
    if (Object.keys(next).length > 0 || priceValue === null) return;

    setBusy(true);
    const payload = { name: name.trim(), description: description.trim(), price: priceValue, repeatable, icon };
    const result = reward
      ? await runAction((input: typeof payload) => updateCustomRewardAction(reward.id, input), payload)
      : await runAction(createCustomRewardAction, payload);
    setBusy(false);
    if (result.ok) onClose();
    else if (result.error.fieldErrors) {
      setErrors(Object.fromEntries(Object.keys(result.error.fieldErrors).map((key) => [key, t("form.error.invalid")])));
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
        <label htmlFor={ids.desc}>{t("shop.form.description")}</label>
        <textarea id={ids.desc} rows={2} value={description} maxLength={600} onChange={(e) => setDescription(e.target.value)}
          aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? `${ids.desc}-err` : undefined} />
        {errors.description ? <p className="field__error" id={`${ids.desc}-err`}>{errors.description}</p> : null}
      </div>
      <div className="field">
        <label htmlFor={ids.price}>{t("shop.form.price")} *</label>
        <input id={ids.price} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)}
          aria-invalid={Boolean(errors.price)} aria-describedby={errors.price ? `${ids.price}-err` : undefined} />
        {errors.price ? <p className="field__error" id={`${ids.price}-err`}>{errors.price}</p> : null}
      </div>
      <div className="field field--set">
        <IconPicker value={icon} onChange={setIcon} />
      </div>
      <label className="check">
        <input type="checkbox" checked={repeatable} onChange={(e) => setRepeatable(e.target.checked)} />
        <span>{t("reward.form.repeatable")}</span>
      </label>
      <div className="modal__actions">
        <button type="button" className="button button--secondary" onClick={onClose}>{t("common.cancel")}</button>
        <button type="submit" className="button button--primary" disabled={busy}>{reward ? t("common.save") : t("common.create")}</button>
      </div>
    </form>
  );
}
