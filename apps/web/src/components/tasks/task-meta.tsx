import { CalendarClock, ListChecks, TriangleAlert } from "lucide-react";
import { t } from "@/i18n/fr";
import { formatDate, formatNumber } from "@/lib/format";
import { areaDisplayName, dayToDate } from "@/lib/game-ui";
import { dayDiff, dueDay, overdueDays } from "@/lib/task-ui";
import type { TaskDto } from "@/server/services/tasks";

export interface NamedRef {
  id: string;
  name: string;
}

export function plural(n: number, one: string, other: string) {
  return t((n < 2 ? one : other) as Parameters<typeof t>[0], { n });
}

export function taskRewardText(task: TaskDto): string {
  return t("task.reward", { exp: formatNumber(task.reward.exp), gold: formatNumber(task.reward.gold) });
}

/** The due-date line of a task: overdue (visual only), today, tomorrow or the date. */
export function DueLabel({ task, today }: { task: TaskDto; today: string }) {
  const day = dueDay(task.due);
  if (!day || task.stage === "COMPLETED") return null;
  const late = overdueDays(task, today);
  if (late > 0) {
    return (
      <span className="task__due task__due--late">
        <TriangleAlert size={16} aria-hidden="true" />
        {plural(late, "task.due.overdue.one", "task.due.overdue.other")}
      </span>
    );
  }
  const diff = dayDiff(today, day);
  const text = diff === 0 ? t("task.due.today") : diff === 1 ? t("task.due.tomorrow") : formatDate(dayToDate(day));
  return (
    <span className="task__due">
      <CalendarClock size={16} aria-hidden="true" />
      {text}
    </span>
  );
}

export function SubTaskCount({ task }: { task: TaskDto }) {
  if (task.subTaskCount === 0) return null;
  return (
    <span className="task__subs">
      <ListChecks size={16} aria-hidden="true" />
      {t("task.subtasks", { done: task.subTasksDone, total: task.subTaskCount })}
    </span>
  );
}

export function AreaDot({ area }: { area: { name: string; barColor: string; archived?: boolean } | undefined }) {
  if (!area) return null;
  return (
    <span className="task__area">
      <span className="dot" style={{ background: area.barColor }} aria-hidden="true" />
      {areaDisplayName(area, (name) => t("area.archivedSuffix", { name }))}
    </span>
  );
}
