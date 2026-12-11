"use client";

import { Orbit, Plus } from "lucide-react";
import { useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import { MAP_ANCHORS, placeAreas } from "@/lib/map-anchors";
import { setAreasView, useAreasView, useNarrow, type AreasViewMode } from "@/lib/view-pref";
import { archiveAreaAction, reorderAreasAction } from "@/server/actions/areas";
import type { AreaDto } from "@/server/services/areas";
import type { HabitDto } from "@/server/services/habits";
import { ActionMenu } from "../ui/ActionMenu";
import { AreaIcon } from "../ui/AreaIcon";
import { Bar } from "../ui/Bar";
import { SceneImage } from "../avatar/AvatarFigure";
import { AreaMap } from "./AreaMap";
import { AreaDetail } from "./AreaDetail";
import { AreaForm } from "./AreaForm";
import type { CSSProperties } from "react";

/** Life Areas page: cards, create/edit, archive, reorder (Monter/Descendre), detail (screens.md section 3). */
export function AreasView({ areas, habits, expToday }: { areas: AreaDto[]; habits: HabitDto[]; expToday: Record<string, number> }) {
  const stored = useAreasView();
  const narrow = useNarrow();
  const view: AreasViewMode = stored ?? "list";
  const [editing, setEditing] = useState<AreaDto | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [busy, setBusy] = useState(false);
  const [announce, setAnnounce] = useState("");

  const active = areas.filter((a) => !a.archived);
  const archived = areas.filter((a) => a.archived);
  const others = placeAreas(active).others;
  const detail = areas.find((a) => a.id === detailId) ?? null;

  function openForm(area: AreaDto | null) {
    setEditing(area);
    setFormOpen(true);
  }

  async function setArchived(area: AreaDto, value: boolean) {
    setBusy(true);
    await runAction(archiveAreaAction, { id: area.id, archived: value });
    setBusy(false);
  }

  async function move(area: AreaDto, delta: -1 | 1) {
    const ids = active.map((a) => a.id);
    const from = ids.indexOf(area.id);
    const to = from + delta;
    if (to < 0 || to >= ids.length) return;
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    setBusy(true);
    const result = await runAction(reorderAreasAction, ids);
    setBusy(false);
    if (result.ok) setAnnounce(t("area.moved", { name: area.name, position: to + 1, total: ids.length }));
  }

  function card(area: AreaDto, index: number, number?: number) {
    const habitCount = habits.filter((h) => h.lifeAreaId === area.id && !h.archived).length;
    const actions = area.archived
      ? [{ label: t("common.restore"), onSelect: () => void setArchived(area, false) }]
      : [
          { label: t("common.edit"), onSelect: () => openForm(area) },
          { label: t("area.moveUp"), onSelect: () => void move(area, -1), disabled: index === 0 },
          { label: t("area.moveDown"), onSelect: () => void move(area, 1), disabled: index === active.length - 1 },
          { label: t("common.archive"), onSelect: () => void setArchived(area, true) },
        ];
    return (
      <li key={area.id} className="area-card" style={{ "--bar-color": area.barColor } as CSSProperties} data-archived={area.archived ? "true" : undefined}>
        <div className="area-card__head">
          <button type="button" className="area-card__open" onClick={() => setDetailId(area.id)} aria-haspopup="dialog">
            {number ? <span className="area-card__number" aria-hidden="true">{number}</span> : null}
            <span className="area-card__icon"><AreaIcon name={area.icon} /></span>
            <span className="area-card__name">{area.name}</span>
            <span className="area-card__level">{t("area.level", { level: area.level })}</span>
          </button>
          <ActionMenu label={t("area.menu", { name: area.name })} actions={actions} />
        </div>
        {area.purpose ? <p className="area-card__purpose">« {area.purpose} »</p> : null}
        <Bar progress={area.progress} color={area.barColor} label={t("area.barLabel", { name: area.name, level: area.level, percent: Math.floor(area.progress * 100) })} />
        <p className="num">{t("area.expOf", { exp: formatNumber(area.expIntoLevel), next: formatNumber(area.expForNext) })}</p>
        <p className="muted num">{t("area.totals", { exp: formatNumber(area.totalExp), gold: formatNumber(area.totalGold) })}</p>
        <p className="muted">{t(habitCount === 1 ? "area.habitCount.one" : "area.habitCount.other", { n: habitCount })}</p>
      </li>
    );
  }

  return (
    <section className="page" aria-busy={busy}>
      <div className="page__head">
        <h1 className="page__title">
          {t("page.areas.title")} <span className="page__subtitle">· {t("rpg.subtitle.map")}</span>
        </h1>
        <div className="page__tools">
          {active.length > 0 ? (
            <div role="group" aria-label={t("map.view")} className="segmented">
              <button type="button" aria-pressed={view === "map"} onClick={() => setAreasView("map")}>{t("map.view.map")}</button>
              <button type="button" aria-pressed={view === "list"} onClick={() => setAreasView("list")}>{t("map.view.list")}</button>
            </div>
          ) : null}
          <button type="button" className="button button--primary page__cta" onClick={() => openForm(null)}>
            <Plus size={20} aria-hidden="true" />
            <span>{t("area.new")}</span>
          </button>
        </div>
      </div>

      {active.length === 0 ? (
        view === "map" && stored !== null ? (
          <div className="area-map" data-empty="true">
            <SceneImage scene="map" className="area-map__scene" />
            <div className="area-map__empty">
              <p className="empty__title">{t("map.empty.title")}</p>
              <p className="empty__help">{t("map.empty.help")}</p>
              <button type="button" className="button button--primary" onClick={() => openForm(null)}>{t("area.empty.cta")}</button>
            </div>
          </div>
        ) : (
          <div className="empty">
            <span className="empty__icon" aria-hidden="true"><Orbit size={48} /></span>
            <p className="empty__title">{t("area.empty.title")}</p>
            <p className="empty__help">{t("area.empty.help")}</p>
            <button type="button" className="button button--primary" onClick={() => openForm(null)}>{t("area.empty.cta")}</button>
          </div>
        )
      ) : view === "map" ? (
        <>
          <AreaMap areas={active} expToday={expToday} onOpen={(area) => setDetailId(area.id)} />
          {narrow ? (
            <ul className="area-grid">{active.map((a, i) => card(a, i, i < MAP_ANCHORS.length ? i + 1 : undefined))}</ul>
          ) : others.length > 0 ? (
            <section aria-labelledby="others-title" className="group">
              <h2 id="others-title" className="section-title">{t("map.others")}</h2>
              <ul className="area-grid">{others.map((area) => card(area, active.indexOf(area)))}</ul>
            </section>
          ) : null}
        </>
      ) : (
        <ul className="area-grid">{active.map((a, i) => card(a, i))}</ul>
      )}

      {archived.length > 0 ? (
        <div className="group">
          <button type="button" className="link-button" aria-expanded={showArchived} onClick={() => setShowArchived((v) => !v)}>
            {t("area.archived", { n: archived.length })}
          </button>
          {showArchived ? <ul className="area-grid">{archived.map((a, i) => card(a, i))}</ul> : null}
        </div>
      ) : null}

      <p className="sr-only" role="status" aria-live="polite">{announce}</p>
      <button type="button" className="fab" aria-label={t("area.new")} onClick={() => openForm(null)}>
        <Plus size={24} aria-hidden="true" />
      </button>

      <AreaForm open={formOpen} area={editing} onClose={() => setFormOpen(false)} />
      <AreaDetail area={detail} habits={habits} onClose={() => setDetailId(null)} />
    </section>
  );
}
