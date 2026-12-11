"use client";

import { GraduationCap, Plus, ScrollText } from "lucide-react";
import { useMemo, useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatDay } from "@/lib/format";
import { tasksWithoutQuest } from "@/lib/journal-ui";
import { GOAL_TABS, type GoalKind, type GoalStage } from "@/lib/task-ui";
import {
  completeQuestAction, deleteQuestAction, reopenQuestAction, setQuestStageAction,
} from "@/server/actions/quests";
import {
  deleteSkillAction, masterSkillAction, reopenSkillAction, setSkillStageAction,
} from "@/server/actions/skills";
import type { GoalDto } from "@/server/services/goals";
import type { TaskDto } from "@/server/services/tasks";
import type { AreaRef } from "../habits/HabitRow";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { useTaskActions } from "../tasks/use-task-actions";
import type { NamedRef } from "../tasks/task-meta";
import { TaskForm } from "../tasks/TaskForm";
import { OrphanTasks } from "./OrphanTasks";
import { gt, goalRewardText, reopenAmountsText, toGoalView, type GoalView } from "./goal-kind";
import { GoalCard } from "./GoalCard";
import { GoalDetail } from "./GoalDetail";
import { GoalForm } from "./GoalForm";

type Pending = { type: "complete" | "reopen" | "delete"; goal: GoalView } | null;

const ACTIONS = {
  quest: { complete: completeQuestAction, reopen: reopenQuestAction, stage: setQuestStageAction, remove: deleteQuestAction },
  skill: { complete: masterSkillAction, reopen: reopenSkillAction, stage: setSkillStageAction, remove: deleteSkillAction },
} as const;

/** Quests and Skills share this screen (screens.md sections 6 and 7); only the texts and the button differ. */
export function GoalsView({
  kind, goals: rawGoals, tasks, areas, today, taskRefs,
}: {
  kind: GoalKind; goals: GoalDto[]; tasks: TaskDto[]; areas: AreaRef[]; today: string;
  /** Quest journal only: what the task form needs for « Tâches hors quête ». */
  taskRefs?: { quests: NamedRef[]; skills: NamedRef[]; rewards: NamedRef[] };
}) {
  const goals = useMemo(() => rawGoals.map((g) => toGoalView(kind, g)), [kind, rawGoals]);
  const [tab, setTab] = useState<GoalStage>("ADVANCING");
  const [form, setForm] = useState<{ open: boolean; goal: GoalView | null }>({ open: false, goal: null });
  const [objectiveFor, setObjectiveFor] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const areaMap = useMemo(() => new Map(areas.map((a) => [a.id, a])), [areas]);
  const areaNames = useMemo(() => Object.fromEntries(areas.map((a) => [a.id, a.name])), [areas]);
  const taskActions = useTaskActions(areaNames);
  const api = ACTIONS[kind];
  const Icon = kind === "quest" ? ScrollText : GraduationCap;

  const counts = Object.fromEntries(GOAL_TABS.map((s) => [s, goals.filter((g) => g.stage === s).length])) as Record<GoalStage, number>;
  const visible = goals.filter((g) => g.stage === tab);
  const detail = detailId ? (goals.find((g) => g.id === detailId) ?? null) : null;
  const linked = (goal: GoalView) => tasks.filter((task) => (kind === "quest" ? task.questId : task.skillId) === goal.id);
  const recent = kind === "skill"
    ? goals.filter((g) => g.stage === "COMPLETED" && g.doneAt).sort((a, b) => (b.doneAt ?? "").localeCompare(a.doneAt ?? "")).slice(0, 3)
    : [];

  async function run(goal: GoalView, call: () => Promise<unknown>) {
    setBusyId(goal.id);
    try {
      await call();
    } finally {
      setBusyId(null);
    }
  }

  function requestComplete(goal: GoalView) {
    // A quest finishes at any progress (spec 7): only ask when tasks remain. A skill is a big moment: always ask.
    if (kind === "skill" || (goal.taskCount > 0 && goal.progress < 1)) setPending({ type: "complete", goal });
    else void doComplete(goal);
  }
  const doComplete = (goal: GoalView) => run(goal, () => runAction(api.complete as (id: string) => Promise<never>, goal.id, { context: { areaNames } }));
  const doReopen = (goal: GoalView) => run(goal, () => runAction(api.reopen as (i: { id: string }) => Promise<never>, { id: goal.id }, { context: { areaNames } }));

  function move(goal: GoalView, stage: GoalStage) {
    if (stage === goal.stage) return;
    if (stage === "COMPLETED") return requestComplete(goal);
    if (goal.stage === "COMPLETED") return setPending({ type: "reopen", goal });
    void run(goal, () => runAction(api.stage as (i: { id: string; stage: GoalStage }) => Promise<never>, { id: goal.id, stage }, { context: { areaNames } }));
  }

  async function confirm() {
    if (!pending) return;
    const { type, goal } = pending;
    if (type === "complete") await doComplete(goal);
    else if (type === "reopen") await doReopen(goal);
    else {
      await run(goal, () => runAction(api.remove as (id: string) => Promise<never>, goal.id));
      if (detailId === goal.id) setDetailId(null);
    }
    setPending(null);
  }

  const dialog = pending
    ? pending.type === "delete"
      ? { title: gt(kind, "delete.title"), message: gt(kind, "delete.message", { name: pending.goal.title }), label: t("common.delete") }
      : pending.type === "reopen"
        ? {
            title: gt(kind, "reopen.title"),
            message: gt(kind, "reopen.message", { amounts: reopenAmountsText(pending.goal.earned, pending.goal.reward) }),
            label: gt(kind, "reopen"),
          }
        : {
            title: gt(kind, "completeQuestion.title"),
            message: kind === "skill"
              ? gt(kind, "completeQuestion.message", { name: pending.goal.title, reward: goalRewardText(pending.goal.reward) })
              : gt(kind, "completeQuestion.message", { done: pending.goal.completedTaskCount, total: pending.goal.taskCount }),
            label: gt(kind, "completeQuestion.confirm"),
          }
    : { title: "", message: "", label: "" };

  const openForm = (goal: GoalView | null) => setForm({ open: true, goal });
  const title = t(kind === "quest" ? "page.quests.title" : "page.skills.title");

  return (
    <section className="page page--wide" aria-busy={busyId !== null}>
      <div className="page__head">
        <h1 className="page__title">
          {title} <span className="page__subtitle">· {t(kind === "quest" ? "rpg.subtitle.journal" : "rpg.subtitle.skills")}</span>
        </h1>
        <button type="button" className="button button--primary page__cta" onClick={() => openForm(null)}>
          <Plus size={20} aria-hidden="true" />
          <span>{gt(kind, "new")}</span>
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="empty">
          <span className="empty__icon" aria-hidden="true"><Icon size={48} /></span>
          <p className="empty__title">{gt(kind, "empty.title")}</p>
          <p className="empty__help">{gt(kind, "empty.help")}</p>
          <button type="button" className="button button--primary" onClick={() => openForm(null)}>{gt(kind, "empty.cta")}</button>
        </div>
      ) : (
        <>
          <div role="group" aria-label={t("goal.tabs")} className="segmented segmented--scroll">
            {GOAL_TABS.map((stage) => (
              <button key={stage} type="button" aria-pressed={tab === stage} onClick={() => setTab(stage)}>
                {gt(kind, `tab.${stage}`)} <span className="muted">{counts[stage]}</span>
              </button>
            ))}
          </div>
          {visible.length === 0 ? (
            <div className="empty">
              <p className="empty__title">{t("goal.noResult.title")}</p>
              <p className="empty__help">{t("goal.noResult.help")}</p>
            </div>
          ) : (
            <ul className="goal-grid">
              {visible.map((goal) => (
                <GoalCard
                  key={goal.id}
                  kind={kind}
                  goal={goal}
                  area={goal.lifeAreaId ? areaMap.get(goal.lifeAreaId) : undefined}
                  today={today}
                  busy={busyId === goal.id}
                  tasks={linked(goal)}
                  taskBusyId={taskActions.busyId}
                  onToggleTask={(task) => void taskActions.toggle(task)}
                  onAddObjective={kind === "quest" && taskRefs ? () => setObjectiveFor(goal.id) : undefined}
                  onOpen={() => setDetailId(goal.id)}
                  onComplete={() => requestComplete(goal)}
                  onReopen={() => setPending({ type: "reopen", goal })}
                  onMove={(stage) => move(goal, stage)}
                  onEdit={() => openForm(goal)}
                  onDelete={() => setPending({ type: "delete", goal })}
                />
              ))}
            </ul>
          )}
          {recent.length > 0 ? (
            <p className="muted">
              {t("skill.recent", { list: recent.map((g) => `${g.title} (${formatDay(new Date(g.doneAt as string))})`).join(", ") })}
            </p>
          ) : null}
        </>
      )}

      {kind === "quest" && taskRefs ? (
        <OrphanTasks tasks={tasksWithoutQuest(tasks)} areas={areas} quests={taskRefs.quests} skills={taskRefs.skills} rewards={taskRefs.rewards}
          today={today} actions={taskActions} />
      ) : null}

      <button type="button" className="fab" aria-label={gt(kind, "new")} onClick={() => openForm(null)}>
        <Plus size={24} aria-hidden="true" />
      </button>

      {kind === "quest" && taskRefs ? (
        <TaskForm open={objectiveFor !== null} task={null} defaults={{ questId: objectiveFor }} areas={areas} quests={taskRefs.quests}
          skills={taskRefs.skills} rewards={taskRefs.rewards} onClose={() => setObjectiveFor(null)} />
      ) : null}
      <GoalForm kind={kind} open={form.open} goal={form.goal} areas={areas} onClose={() => setForm((f) => ({ ...f, open: false }))} />
      <GoalDetail
        kind={kind}
        goal={detail}
        area={detail?.lifeAreaId ? areaMap.get(detail.lifeAreaId) : undefined}
        tasks={detail ? linked(detail) : []}
        today={today}
        busy={detail ? busyId === detail.id : false}
        taskBusyId={taskActions.busyId}
        areaNames={areaNames}
        onClose={() => setDetailId(null)}
        onEdit={() => detail && openForm(detail)}
        onMove={(stage) => detail && move(detail, stage)}
        onComplete={() => detail && requestComplete(detail)}
        onReopen={() => detail && setPending({ type: "reopen", goal: detail })}
        onToggleTask={(task) => void taskActions.toggle(task)}
      />
      <ConfirmDialog
        open={pending !== null}
        title={dialog.title}
        message={dialog.message}
        confirmLabel={dialog.label}
        busy={busyId !== null}
        onConfirm={() => void confirm()}
        onCancel={() => setPending(null)}
      />
      {taskActions.reopenDialog}
    </section>
  );
}
