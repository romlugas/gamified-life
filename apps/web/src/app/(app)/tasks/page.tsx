import { TasksView } from "@/components/tasks/TasksView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import {
  createContext, listAreas, listCustomRewards, listQuests, listSkills, listTasks, today,
} from "@/server/services";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [tasks, areas, quests, skills, rewards] = await Promise.all([
    listTasks(ctx),
    listAreas(ctx, { includeArchived: true }),
    listQuests(ctx),
    listSkills(ctx),
    listCustomRewards(ctx),
  ]);
  return (
    <TasksView
      tasks={tasks}
      areas={areas.map((a) => ({ id: a.id, name: a.name, barColor: a.barColor, archived: a.archived }))}
      quests={quests.map((q) => ({ id: q.id, name: String(q.title) }))}
      skills={skills.map((s) => ({ id: s.id, name: String(s.title) }))}
      rewards={rewards.map((r) => ({ id: r.id, name: r.name }))}
      today={today(ctx)}
      nowIso={ctx.now.toISOString()}
    />
  );
}
