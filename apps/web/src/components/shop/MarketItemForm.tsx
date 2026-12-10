"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { parseAmount } from "@/lib/game-ui";
import { createMarketItemAction, updateMarketItemAction } from "@/server/actions/market";
import type { MarketItemDto } from "@/server/services/market";
import { Modal } from "../ui/Modal";

const MAX_PRICE = 1_000_000;

/** Create / edit form of a Boutique item (screens.md section 13). The code is write-only and masked. */
export function MarketItemForm({ open, item, onClose }: { open: boolean; item: MarketItemDto | null; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title={item ? t("shop.form.editTitle") : t("shop.form.newTitle")}>
      {open ? <Body item={item} onClose={onClose} /> : null}
    </Modal>
  );
}

function Body({ item, onClose }: { item: MarketItemDto | null; onClose: () => void }) {
  const ids = { name: useId(), desc: useId(), price: useId(), code: useId() };
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [price, setPrice] = useState(String(item?.price ?? 100));
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [removeCode, setRemoveCode] = useState(false);
  const [repeatable, setRepeatable] = useState(item?.repeatable ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const priceValue = parseAmount(price, MAX_PRICE);
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = t("form.error.required");
    else if (name.trim().length > 60) next.name = t("form.error.tooLong", { max: 60 });
    if (priceValue === null) next.price = t("shop.form.error.price");
    if (code.trim().length > 200) next.code = t("shop.form.error.code");
    if (description.trim().length > 500) next.description = t("form.error.tooLong", { max: 500 });
    setErrors(next);
    if (Object.keys(next).length > 0 || priceValue === null) return;

    setBusy(true);
    const payload = {
      name: name.trim(), description: description.trim(), price: priceValue, repeatable,
      // The stored code is never sent to the browser: only a typed code replaces it, "remove" clears it.
      ...(code.trim() ? { discountCode: code.trim() } : removeCode ? { discountCode: "" } : {}),
    };
    const result = item
      ? await runAction((input: typeof payload) => updateMarketItemAction(item.id, input), payload)
      : await runAction(createMarketItemAction, payload);
    setBusy(false);
    if (result.ok) onClose();
    else if (result.error.fieldErrors) {
      setErrors(Object.fromEntries(Object.keys(result.error.fieldErrors).map((key) => [key === "discountCode" ? "code" : key, t("form.error.invalid")])));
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
      <div className="field">
        <label htmlFor={ids.code}>{t("shop.form.code")}</label>
        <div className="secret-field">
          <input id={ids.code} type={showCode ? "text" : "password"} value={code} autoComplete="off" spellCheck={false}
            autoCapitalize="off" disabled={removeCode} onChange={(e) => setCode(e.target.value)}
            aria-invalid={Boolean(errors.code)} aria-describedby={`${ids.code}-help`} />
          <button type="button" className="icon-button" aria-pressed={showCode}
            aria-label={showCode ? t("shop.form.codeHide") : t("shop.form.codeShow")} onClick={() => setShowCode((v) => !v)}>
            {showCode ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
          </button>
        </div>
        <p className="field__hint" id={`${ids.code}-help`}>
          {item?.hasDiscountCode ? t("shop.form.codeStored") : t("shop.form.codeHelp")}
        </p>
        {errors.code ? <p className="field__error">{errors.code}</p> : null}
        {item?.hasDiscountCode ? (
          <label className="check">
            <input type="checkbox" checked={removeCode} onChange={(e) => { setRemoveCode(e.target.checked); if (e.target.checked) setCode(""); }} />
            <span>{t("shop.form.codeRemove")}</span>
          </label>
        ) : null}
      </div>
      <label className="check">
        <input type="checkbox" checked={repeatable} onChange={(e) => setRepeatable(e.target.checked)} />
        <span>{t("shop.form.repeatable")}</span>
      </label>
      <div className="modal__actions">
        <button type="button" className="button button--secondary" onClick={onClose}>{t("common.cancel")}</button>
        <button type="submit" className="button button--primary" disabled={busy}>{item ? t("common.save") : t("common.create")}</button>
      </div>
    </form>
  );
}
