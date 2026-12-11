import { GoalsView } from "@/components/goals/GoalsView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, listAreas, listCustomRewards, listSkills, listTasks, listQuests, today } from "@/server/services";

export const dynamic = "force-dynamic";

export default async function QuestsPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [goals, tasks, areas, skills, rewards] = await Promise.all([
    listQuests(ctx), listTasks(ctx), listAreas(ctx, { includeArchived: true }), listSkills(ctx), listCustomRewards(ctx),
  ]);
  return (
    <GoalsView
      kind="quest"
      goals={goals}
      tasks={tasks}
      areas={areas.map((a) => ({ id: a.id, name: a.name, barColor: a.barColor, archived: a.archived }))}
      today={today(ctx)}
      taskRefs={{
        quests: goals.map((q) => ({ id: q.id, name: String(q.title) })),
        skills: skills.map((s) => ({ id: s.id, name: String(s.title) })),
        rewards: rewards.map((r) => ({ id: r.id, name: r.name })),
      }}
    />
  );
}
