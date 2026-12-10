"use client";

import { ListTodo, Plus } from "lucide-react";
import { useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { areaDisplayName, filterableAreas } from "@/lib/game-ui";
import {
  DUE_GROUPS, TASK_DIFFICULTIES, TASK_STAGES, dueGroup, isRecent, sortTasks,
  type TaskDifficulty, type TaskStage,
} from "@/lib/task-ui";
import { setTasksView, useTasksView } from "@/lib/view-pref";
import { createTaskAction, deleteTaskAction } from "@/server/actions/tasks";
import type { TaskDto } from "@/server/services/tasks";
import type { AreaRef } from "../habits/HabitRow";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { TaskCard, TaskRow, type TaskItemProps } from "./TaskItem";
import { TaskDetail } from "./TaskDetail";
import { TaskForm, type TaskFormDefaults } from "./TaskForm";
import type { NamedRef } from "./task-meta";
import { useTaskActions } from "./use-task-actions";

const stageLabel = (stage: TaskStage) => t(`stage.${stage}` as Parameters<typeof t>[0]);
const DEFAULT_LIST_STAGES: TaskStage[] = ["CAPTURE", "PENDING", "ADVANCING"];

/** Tasks page: board by stage or list (screens.md section 5). The view choice lives in localStorage. */
export function TasksView({
  tasks, areas, quests, skills, rewards, today, nowIso,
}: {
  tasks: TaskDto[]; areas: AreaRef[]; quests: NamedRef[]; skills: NamedRef[]; rewards: NamedRef[]; today: string; nowIso: string;
}) {
  const view = useTasksView();
  const [areaFilter, setAreaFilter] = useState("");
  const [diffFilter, setDiffFilter] = useState<"" | TaskDifficulty>("");
  const [listStages, setListStages] = useState<TaskStage[]>(DEFAULT_LIST_STAGES);
  const [form, setForm] = useState<{ open: boolean; task: TaskDto | null; defaults?: TaskFormDefaults }>({ open: false, task: null });
  const [detailId, setDetailId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<TaskDto | null>(null);
  const [busyMutation, setBusyMutation] = useState(false);
  const [activeCol, setActiveCol] = useState(0);
  const boardRef = useRef<HTMLDivElement>(null);

  const archivedName = (name: string) => t("area.archivedSuffix", { name });
  const areaMap = useMemo(() => new Map(areas.map((a) => [a.id, a])), [areas]);
  const areaNames = useMemo(() => Object.fromEntries(areas.map((a) => [a.id, a.name])), [areas]);
  const questNames = useMemo(() => new Map(quests.map((q) => [q.id, q.name])), [quests]);
  const skillNames = useMemo(() => new Map(skills.map((s) => [s.id, s.name])), [skills]);
  const rewardNames = useMemo(() => new Map(rewards.map((r) => [r.id, r.name])), [rewards]);
  const actions = useTaskActions(areaNames);
  const now = useMemo(() => new Date(nowIso), [nowIso]);

  const filtered = tasks.filter(
    (task) => (!areaFilter || (areaFilter === "none" ? !task.lifeAreaId : task.lifeAreaId === areaFilter)) && (!diffFilter || task.difficulty === diffFilter),
  );
  const detail = detailId ? (tasks.find((task) => task.id === detailId) ?? null) : null;

  const openForm = (task: TaskDto | null, defaults?: TaskFormDefaults) => setForm({ open: true, task, defaults });

  async function confirmDelete() {
    if (!deleting) return;
    setBusyMutation(true);
    const result = await runAction(deleteTaskAction, deleting.id);
    setBusyMutation(false);
    if (result.ok && detailId === deleting.id) setDetailId(null);
    setDeleting(null);
  }

  function itemProps(task: TaskDto): TaskItemProps {
    return {
      task,
      area: task.lifeAreaId ? areaMap.get(task.lifeAreaId) : undefined,
      questName: task.questId ? questNames.get(task.questId) : undefined,
      skillName: task.skillId ? skillNames.get(task.skillId) : undefined,
      today,
      busy: actions.busyId === task.id || busyMutation,
      onOpen: () => setDetailId(task.id),
      onComplete: () => void actions.complete(task),
      onToggle: () => void actions.toggle(task),
      onMove: (stage) => void actions.move(task, stage),
      onEdit: () => openForm(task),
      onDelete: () => setDeleting(task),
    };
  }

  function showAllCompleted() {
    setListStages(["COMPLETED"]);
    setTasksView("list");
  }

  function pickColumn(index: number) {
    const board = boardRef.current;
    if (!board) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    board.scrollTo({ left: index * board.clientWidth, behavior: reduce ? "auto" : "smooth" });
    setActiveCol(index);
  }

  const counts = Object.fromEntries(TASK_STAGES.map((s) => [s, filtered.filter((task) => task.stage === s).length])) as Record<TaskStage, number>;

  return (
    <section className="page page--wide" aria-busy={busyMutation}>
      <div className="page__head">
        <h1 className="page__title">{t("page.tasks.title")}</h1>
        <button type="button" className="button button--primary page__cta" onClick={() => openForm(null)}>
          <Plus size={20} aria-hidden="true" />
          <span>{t("task.new")}</span>
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="empty">
          <span className="empty__icon" aria-hidden="true"><ListTodo size={48} /></span>
          <p className="empty__title">{t("task.empty.title")}</p>
          <p className="empty__help">{t("task.empty.help")}</p>
          <button type="button" className="button button--primary" onClick={() => openForm(null)}>{t("task.empty.cta")}</button>
        </div>
      ) : (
        <>
          <div className="toolbar toolbar--tasks">
            <div role="group" aria-label={t("task.view")} className="segmented">
              <button type="button" aria-pressed={view === "board"} onClick={() => setTasksView("board")}>{t("task.view.board")}</button>
              <button type="button" aria-pressed={view === "list"} onClick={() => setTasksView("list")}>{t("task.view.list")}</button>
            </div>
            <div className="toolbar__area">
              <label htmlFor="task-area-filter" className="sr-only">{t("task.filter.area")}</label>
              <select id="task-area-filter" value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}>
                <option value="">{t("task.filter.allAreas")}</option>
                {filterableAreas(areas, tasks).map((a) => <option key={a.id} value={a.id}>{areaDisplayName(a, archivedName)}</option>)}
                <option value="none">{t("habit.form.noArea")}</option>
              </select>
            </div>
            <div className="toolbar__area">
              <label htmlFor="task-diff-filter" className="sr-only">{t("task.filter.difficulty")}</label>
              <select id="task-diff-filter" value={diffFilter} onChange={(e) => setDiffFilter(e.target.value as "" | TaskDifficulty)}>
                <option value="">{t("task.filter.allDifficulties")}</option>
                {TASK_DIFFICULTIES.map((d) => <option key={d} value={d}>{t(`taskDifficulty.${d}` as Parameters<typeof t>[0])}</option>)}
              </select>
            </div>
          </div>

          {view === "board" ? (
            <>
              <div role="tablist" aria-label={t("task.board.tabs")} className="board-tabs">
                {TASK_STAGES.map((stage, index) => (
                  <button key={stage} type="button" role="tab" aria-selected={activeCol === index} onClick={() => pickColumn(index)}>
                    {stageLabel(stage)} <span className="muted">{counts[stage]}</span>
                  </button>
                ))}
              </div>
              <div
                className="board"
                ref={boardRef}
                role="region"
                aria-label={t("task.board.label")}
                onScroll={(e) => setActiveCol(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
              >
                {TASK_STAGES.map((stage) => {
                  const items = sortTasks(filtered.filter((task) => task.stage === stage && (stage !== "COMPLETED" || isRecent(task.completedAt, now))));
                  return (
                    <Column key={stage} stage={stage} count={counts[stage]} onDropTask={(id) => {
                      const dropped = tasks.find((task) => task.id === id);
                      if (dropped) void actions.move(dropped, stage);
                    }}>
                      {items.length === 0 ? (
                        <li className="board__empty"><p>{t("task.board.empty")}</p><p className="muted">{t("task.board.emptyHelp")}</p></li>
                      ) : items.map((task) => <TaskCard key={task.id} {...itemProps(task)} />)}
                      {stage === "COMPLETED" ? (
                        <li className="board__foot">
                          <span className="muted">{t("task.board.recent")}</span>
                          <button type="button" className="link-button" onClick={showAllCompleted}>{t("task.board.seeAll")}</button>
                        </li>
                      ) : null}
                      {stage !== "COMPLETED" ? <QuickAdd stage={stage} areaNames={areaNames} /> : null}
                    </Column>
                  );
                })}
              </div>
            </>
          ) : view === "list" ? (
            <ListView
              tasks={filtered} stages={listStages} onStages={setListStages} counts={counts} today={today} itemProps={itemProps}
            />
          ) : null}
        </>
      )}

      <button type="button" className="fab" aria-label={t("task.new")} onClick={() => openForm(null)}>
        <Plus size={24} aria-hidden="true" />
      </button>

      <TaskForm open={form.open} task={form.task} defaults={form.defaults} areas={areas} quests={quests} skills={skills} rewards={rewards}
        onClose={() => setForm((f) => ({ ...f, open: false }))} />
      <TaskDetail
        task={detail}
        area={detail?.lifeAreaId ? areaMap.get(detail.lifeAreaId) : undefined}
        questName={detail?.questId ? questNames.get(detail.questId) : undefined}
        skillName={detail?.skillId ? skillNames.get(detail.skillId) : undefined}
        rewardName={detail?.customRewardId ? rewardNames.get(detail.customRewardId) : undefined}
        today={today}
        busy={detail ? actions.busyId === detail.id : false}
        onClose={() => setDetailId(null)}
        onEdit={() => detail && openForm(detail)}
        onMove={(stage) => detail && void actions.move(detail, stage)}
        onComplete={() => detail && void actions.complete(detail)}
      />
      <ConfirmDialog
        open={deleting !== null}
        title={t("task.delete.title")}
        message={t("task.delete.message", { name: deleting?.title ?? "" })}
        confirmLabel={t("common.delete")}
        busy={busyMutation}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      />
      {actions.reopenDialog}
    </section>
  );
}

function Column({ stage, count, onDropTask, children }: { stage: TaskStage; count: number; onDropTask: (id: string) => void; children: React.ReactNode }) {
  const [over, setOver] = useState(false);
  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    const id = event.dataTransfer.getData("text/plain");
    if (id) onDropTask(id);
  }
  return (
    <section className="board__col" data-stage={stage} data-over={over ? "true" : undefined} aria-labelledby={`col-${stage}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <h2 className="board__title" id={`col-${stage}`}>
        <span className="stage-dot" aria-hidden="true" />
        {stageLabel(stage)} <span className="muted">{count}</span>
      </h2>
      <ul className="board__list">{children}</ul>
    </section>
  );
}

function QuickAdd({ stage, areaNames }: { stage: TaskStage; areaNames: Record<string, string> }) {
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = title.trim();
    if (!value || busy) return;
    setBusy(true);
    const result = await runAction(createTaskAction, { title: value.slice(0, 200), stage: stage as "CAPTURE" | "PENDING" | "ADVANCING" }, { context: { areaNames } });
    setBusy(false);
    if (result.ok) setTitle("");
  }
  const label = t("task.board.quickAdd", { stage: stageLabel(stage) });
  return (
    <li className="board__add">
      <form className="inline-add" onSubmit={submit}>
        <input value={title} maxLength={200} aria-label={label} placeholder={t("task.board.quickAddPlaceholder")} onChange={(e) => setTitle(e.target.value)} />
        <button type="submit" className="icon-button" disabled={busy || !title.trim()} aria-label={t("task.board.quickAddButton")}>
          <Plus size={20} aria-hidden="true" />
        </button>
      </form>
    </li>
  );
}

function ListView({
  tasks, stages, onStages, counts, today, itemProps,
}: {
  tasks: TaskDto[]; stages: TaskStage[]; onStages: (stages: TaskStage[]) => void; counts: Record<TaskStage, number>; today: string;
  itemProps: (task: TaskDto) => TaskItemProps;
}) {
  const visible = sortTasks(tasks.filter((task) => stages.includes(task.stage)));
  const groups = DUE_GROUPS.map((group) => ({ group, items: visible.filter((task) => dueGroup(task, today) === group) })).filter((g) => g.items.length > 0);
  const toggle = (stage: TaskStage) => onStages(stages.includes(stage) ? stages.filter((s) => s !== stage) : [...stages, stage]);
  return (
    <>
      <div role="group" aria-label={t("task.filter.stages")} className="chips">
        {TASK_STAGES.map((stage) => (
          <button key={stage} type="button" className="chip-button" aria-pressed={stages.includes(stage)} onClick={() => toggle(stage)}>
            {stageLabel(stage)} <span className="muted">{counts[stage]}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{t("task.filter.count", { n: visible.length })}</p>
      {groups.length === 0 ? (
        <div className="empty">
          <p className="empty__title">{t("task.noResult.title")}</p>
          <p className="empty__help">{t("task.noResult.help")}</p>
        </div>
      ) : groups.map(({ group, items }) => (
        <div key={group} className="group">
          <h2 className="group__title" data-late={group === "overdue" ? "true" : undefined}>{t(`task.group.${group}` as Parameters<typeof t>[0])}</h2>
          <ul className="task-list">
            {items.map((task) => <TaskRow key={task.id} {...itemProps(task)} />)}
          </ul>
        </div>
      ))}
    </>
  );
}
