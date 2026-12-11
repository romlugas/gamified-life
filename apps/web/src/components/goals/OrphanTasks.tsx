"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { TASK_STAGES } from "@/lib/task-ui";
import { deleteTaskAction } from "@/server/actions/tasks";
import type { TaskDto } from "@/server/services/tasks";
import type { AreaRef } from "../habits/HabitRow";
import { useTaskActions } from "../tasks/use-task-actions";
import { TaskForm } from "../tasks/TaskForm";
import { AreaDot, DueLabel, taskRewardText, type NamedRef } from "../tasks/task-meta";
import { ActionMenu } from "../ui/ActionMenu";
import { ConfirmDialog } from "../ui/ConfirmDialog";

/**
 * « Tâches hors quête » (rpg-screens.md section 4): open tasks that belong to no quest, under the
 * journal. The checkbox completes a task like anywhere else; « Rattacher à une quête… » opens the
 * task form, whose quest field is the existing `questId` update.
 */
export function OrphanTasks({
  tasks, areas, quests, skills, rewards, today, actions,
}: {
  tasks: TaskDto[]; areas: AreaRef[]; quests: NamedRef[]; skills: NamedRef[]; rewards: NamedRef[]; today: string;
  actions: Pick<ReturnType<typeof useTaskActions>, "busyId" | "toggle" | "move">;
}) {
  const [form, setForm] = useState<{ open: boolean; task: TaskDto | null }>({ open: false, task: null });
  const [deleting, setDeleting] = useState<TaskDto | null>(null);
  const [busy, setBusy] = useState(false);
  const areaMap = new Map(areas.map((a) => [a.id, a]));

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    await runAction(deleteTaskAction, deleting.id);
    setBusy(false);
    setDeleting(null);
  }

  return (
    <section className="orphans" aria-labelledby="orphans-title">
      <div className="section-head">
        <h2 id="orphans-title" className="section-title">
          {t("journal.orphans.title")} <span className="muted num">({tasks.length})</span>
        </h2>
        <Link href="/tasks">{t("journal.orphans.manage")}</Link>
      </div>
      {tasks.length === 0 ? (
        <p className="muted">{t("journal.orphans.none")}</p>
      ) : (
        <ul className="orphans__list">
          {tasks.map((task) => (
            <li key={task.id}>
              <label className="subtask__check">
                <input type="checkbox" checked={false} disabled={actions.busyId === task.id}
                  aria-label={t("journal.objective.toggle", { name: task.title })} onChange={() => void actions.toggle(task)} />
                <span>{task.title}</span>
              </label>
              <span className="task__meta">
                <AreaDot area={task.lifeAreaId ? areaMap.get(task.lifeAreaId) : undefined} />
                <span>{t(`difficulty.${task.difficulty}` as Parameters<typeof t>[0])}</span>
                <DueLabel task={task} today={today} />
                <span className="task__reward">{taskRewardText(task)}</span>
              </span>
              <ActionMenu
                label={t("journal.orphans.menu", { name: task.title })}
                actions={[
                  { label: t("common.edit"), onSelect: () => setForm({ open: true, task }) },
                  ...TASK_STAGES.filter((stage) => stage !== task.stage).map((stage) => ({
                    label: t("task.moveTo", { stage: t(`stage.${stage}` as Parameters<typeof t>[0]) }),
                    onSelect: () => void actions.move(task, stage),
                  })),
                  { label: t("journal.orphans.attach"), onSelect: () => setForm({ open: true, task }) },
                  { label: t("common.delete"), onSelect: () => setDeleting(task), danger: true },
                ]}
              />
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="button button--secondary" onClick={() => setForm({ open: true, task: null })}>
        <Plus size={20} aria-hidden="true" />
        <span>{t("journal.orphans.add")}</span>
      </button>
      <TaskForm open={form.open} task={form.task} areas={areas} quests={quests} skills={skills} rewards={rewards}
        onClose={() => setForm((f) => ({ ...f, open: false }))} />
      <ConfirmDialog
        open={deleting !== null}
        title={t("journal.orphans.deleteTitle")}
        message={t("journal.orphans.deleteMessage", { name: deleting?.title ?? "" })}
        confirmLabel={t("common.delete")}
        busy={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      />
    </section>
  );
}
