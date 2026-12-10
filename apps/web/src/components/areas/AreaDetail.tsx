"use client";

import { useId, useState, type FormEvent } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import { parseAmount } from "@/lib/game-ui";
import { setAreaManualExpAction } from "@/server/actions/areas";
import type { AreaDto } from "@/server/services/areas";
import type { HabitDto } from "@/server/services/habits";
import { AreaIcon } from "../ui/AreaIcon";
import { Bar } from "../ui/Bar";
import { Modal } from "../ui/Modal";

/** Area detail: level, totals, Manual EXP field and the linked habits (screens.md section 3). */
export function AreaDetail({
  area, habits, onClose,
}: { area: AreaDto | null; habits: HabitDto[]; onClose: () => void }) {
  return (
    <Modal open={area !== null} onClose={onClose} title={area?.name ?? ""}>
      {area ? <DetailBody key={area.id} area={area} habits={habits} /> : null}
    </Modal>
  );
}

function DetailBody({ area, habits }: { area: AreaDto; habits: HabitDto[] }) {
  const inputId = useId();
  const [text, setText] = useState(String(area.manualExp));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const linked = habits.filter((h) => h.lifeAreaId === area.id && !h.archived);
  const value = parseAmount(text, 10_000_000);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (value === null) {
      setError(t("area.manualExp.error"));
      return;
    }
    setError("");
    setBusy(true);
    const result = await runAction(setAreaManualExpAction, { id: area.id, manualExp: value }, {
      context: { areaNames: { [area.id]: area.name } },
    });
    setBusy(false);
    if (result.ok) setText(String(result.data.area.manualExp));
  }

  return (
    <div className="detail">
      <div className="detail__head" style={{ ["--bar-color" as string]: area.barColor }}>
        <span className="area-card__icon"><AreaIcon name={area.icon} size={24} /></span>
        <div>
          <p className="detail__level">{t("area.level", { level: area.level })}</p>
          {area.purpose ? <p className="muted">« {area.purpose} »</p> : null}
        </div>
      </div>
      <Bar progress={area.progress} color={area.barColor} label={t("area.barLabel", { name: area.name, level: area.level, percent: Math.floor(area.progress * 100) })} />
      <p className="num">{t("area.expOf", { exp: formatNumber(area.expIntoLevel), next: formatNumber(area.expForNext) })}</p>
      <p className="muted num">{t("area.totals", { exp: formatNumber(area.totalExp), gold: formatNumber(area.totalGold) })}</p>

      <form className="form form--inline" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor={inputId}>{t("area.manualExp.label")}</label>
          <input id={inputId} inputMode="numeric" value={text} onChange={(e) => setText(e.target.value)}
            aria-invalid={Boolean(error)} aria-describedby={`${inputId}-note`} />
          <p id={`${inputId}-note`} className={error ? "field__error" : "muted field__note"}>
            {error || t("area.manualExp.note")}
          </p>
        </div>
        <button type="submit" className="button button--secondary" disabled={busy || value === area.manualExp}>
          {t("area.manualExp.apply")}
        </button>
      </form>

      <h3 className="detail__sub">{t("area.linkedHabits", { n: linked.length })}</h3>
      {linked.length === 0 ? (
        <p className="muted">{t("area.noHabits")}</p>
      ) : (
        <ul className="plain-list">
          {linked.map((h) => (
            <li key={h.id}>
              <span>{h.name}</span>
              <span className="muted num">{t("habit.reward", { exp: formatNumber(h.nextReward.exp), gold: formatNumber(h.nextReward.gold) })}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
