"use client";

import { Plus, Repeat } from "lucide-react";
import { useMemo, useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { groupHabitsByArea, sortHabits } from "@/lib/game-ui";
import { archiveHabitAction, deleteHabitAction } from "@/server/actions/habits";
import type { HabitDto } from "@/server/services/habits";
import { Bar } from "../ui/Bar";
import { ActionMenu } from "../ui/ActionMenu";
import { PlayerHead } from "../avatar/PlayerLook";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { HabitForm } from "./HabitForm";
import { HabitRow, type AreaRef } from "./HabitRow";
import { useHabitActions } from "./use-habit-actions";

type Filter = "todo" | "done" | "all";
const FILTERS: Filter[] = ["todo", "done", "all"];

/** Habits page: grouped by Life Area, one-tap execute/undo, archived list (screens.md section 4). */
export function HabitsView({ habits, areas }: { habits: HabitDto[]; areas: AreaRef[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [areaFilter, setAreaFilter] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [editing, setEditing] = useState<HabitDto | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<HabitDto | null>(null);
  const [busyMutation, setBusyMutation] = useState(false);

  // Active areas first (in their order), then archived ones: archived areas still own habits.
  const orderedAreas = useMemo(
    () => [...areas.filter((a) => !a.archived), ...areas.filter((a) => a.archived)],
    [areas],
  );
  const activeAreas = useMemo(() => areas.filter((a) => !a.archived), [areas]);
  const areaLabel = (a: AreaRef) => (a.archived ? t("area.archivedSuffix", { name: a.name }) : a.name);
  const areaMap = useMemo(() => new Map(areas.map((a) => [a.id, a])), [areas]);
  const areaNames = useMemo(() => Object.fromEntries(areas.map((a) => [a.id, a.name])), [areas]);
  const habitNames = useMemo(() => Object.fromEntries(habits.map((h) => [h.id, h.name])), [habits]);
  const { busyId, execute, undo } = useHabitActions(areaNames, habitNames);

  const active = habits.filter((h) => !h.archived);
  const archived = habits.filter((h) => h.archived);
  const doneCount = active.filter((h) => h.doneCountToday > 0).length;

  const visible = sortHabits(
    active.filter(
      (h) =>
        (filter === "all" || (filter === "done" ? h.doneCountToday > 0 : h.doneCountToday === 0)) &&
        (!areaFilter || (areaFilter === "none" ? h.lifeAreaId === null : h.lifeAreaId === areaFilter)),
    ),
    orderedAreas.map((a) => a.id),
  );
  const groups = groupHabitsByArea(visible, orderedAreas);

  function openForm(habit: HabitDto | null) {
    setEditing(habit);
    setFormOpen(true);
  }

  async function toggleArchive(habit: HabitDto) {
    setBusyMutation(true);
    await runAction(archiveHabitAction, { id: habit.id, archived: !habit.archived });
    setBusyMutation(false);
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusyMutation(true);
    await runAction(deleteHabitAction, deleting.id);
    setBusyMutation(false);
    setDeleting(null);
  }

  function menuFor(habit: HabitDto) {
    return (
      <ActionMenu
        label={t("habit.menu", { name: habit.name })}
        actions={[
          { label: t("common.edit"), onSelect: () => openForm(habit) },
          { label: habit.archived ? t("common.restore") : t("common.archive"), onSelect: () => void toggleArchive(habit) },
          { label: t("common.delete"), onSelect: () => setDeleting(habit), danger: true },
        ]}
      />
    );
  }

  return (
    <section className="page" aria-busy={busyMutation}>
      <div className="page__head">
        <div className="page__head-avatar">
          <PlayerHead size="thumb" />
          <h1 className="page__title">{t("page.habits.title")}</h1>
        </div>
        <button type="button" className="button button--primary page__cta" onClick={() => openForm(null)}>
          <Plus size={20} aria-hidden="true" />
          <span>{t("habit.new")}</span>
        </button>
      </div>

      {active.length === 0 ? (
        <div className="empty">
          <span className="empty__icon" aria-hidden="true"><Repeat size={48} /></span>
          <p className="empty__title">{t("habit.empty.title")}</p>
          <p className="empty__help">{t("habit.empty.help")}</p>
          <button type="button" className="button button--primary" onClick={() => openForm(null)}>{t("habit.empty.cta")}</button>
        </div>
      ) : (
        <>
          <div className="toolbar">
            <div role="group" aria-label={t("habit.filter.status")} className="segmented">
              {FILTERS.map((value) => (
                <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
                  {t(`habit.filter.${value}` as Parameters<typeof t>[0])}
                </button>
              ))}
            </div>
            <div className="toolbar__area">
              <label htmlFor="habit-area-filter" className="sr-only">{t("habit.filter.area")}</label>
              <select id="habit-area-filter" value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}>
                <option value="">{t("habit.filter.allAreas")}</option>
                {orderedAreas
                  .filter((a) => !a.archived || active.some((h) => h.lifeAreaId === a.id))
                  .map((a) => <option key={a.id} value={a.id}>{areaLabel(a)}</option>)}
                <option value="none">{t("habit.form.noArea")}</option>
              </select>
            </div>
          </div>
          <div className="today-progress">
            <p aria-live="polite">{t("habit.todayProgress", { done: doneCount, total: active.length })}</p>
            <Bar progress={active.length ? doneCount / active.length : 0} label={t("habit.todayProgress", { done: doneCount, total: active.length })} />
          </div>

          {groups.length === 0 ? (
            <div className="empty">
              <p className="empty__title">{t("habit.noResult.title")}</p>
              <p className="empty__help">{t("habit.noResult.help")}</p>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.key} className="group">
                <h2 className="group__title">
                  {group.area ? <span className="dot" style={{ background: group.area.barColor }} aria-hidden="true" /> : null}
                  {group.area ? areaLabel(group.area) : t("habit.noArea")}
                </h2>
                <ul className="habit-list">
                  {group.items.map((habit) => (
                    <HabitRow
                      key={habit.id}
                      habit={habit}
                      area={group.area}
                      showArea={false}
                      busy={busyId === habit.id || busyMutation}
                      onExecute={() => void execute(habit.id)}
                      onUndo={() => void undo(habit.id)}
                      menu={menuFor(habit)}
                    />
                  ))}
                </ul>
              </div>
            ))
          )}
        </>
      )}

      {archived.length > 0 ? (
        <div className="group">
          <button type="button" className="link-button" aria-expanded={showArchived} onClick={() => setShowArchived((v) => !v)}>
            {t("habit.archived", { n: archived.length })}
          </button>
          {showArchived ? (
            <ul className="habit-list">
              {archived.map((habit) => (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  area={habit.lifeAreaId ? areaMap.get(habit.lifeAreaId) : undefined}
                  busy={busyMutation}
                  onExecute={() => undefined}
                  onUndo={() => undefined}
                  menu={menuFor(habit)}
                />
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <button type="button" className="fab" aria-label={t("habit.new")} onClick={() => openForm(null)}>
        <Plus size={24} aria-hidden="true" />
      </button>

      <HabitForm open={formOpen} habit={editing} areas={areas} defaultAreaId={activeAreas.some((a) => a.id === areaFilter) ? areaFilter : null} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={deleting !== null}
        title={t("habit.delete.title")}
        message={t("habit.delete.message", { name: deleting?.name ?? "" })}
        confirmLabel={t("common.delete")}
        busy={busyMutation}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      />
    </section>
  );
}
