import { GoalsView } from "@/components/goals/GoalsView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, listAreas, listTasks, listSkills, today } from "@/server/services";

export const dynamic = "force-dynamic";

export default async function SkillsPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [goals, tasks, areas] = await Promise.all([listSkills(ctx), listTasks(ctx), listAreas(ctx, { includeArchived: true })]);
  return (
    <GoalsView
      kind="skill"
      goals={goals}
      tasks={tasks}
      areas={areas.map((a) => ({ id: a.id, name: a.name, barColor: a.barColor, archived: a.archived }))}
      today={today(ctx)}
    />
  );
}
