import { HabitsView } from "@/components/habits/HabitsView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, listAreas, listHabits } from "@/server/services";

export default async function HabitsPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [habits, areas] = await Promise.all([
    listHabits(ctx, { includeArchived: true }),
    listAreas(ctx, { includeArchived: true }),
  ]);
  return (
    <HabitsView
      habits={habits}
      areas={areas.map((a) => ({ id: a.id, name: a.name, barColor: a.barColor, archived: a.archived }))}
    />
  );
}
