import { AreasView } from "@/components/areas/AreasView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, getDashboard, listAreas, listHabits } from "@/server/services";

export default async function AreasPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [areas, habits, dashboard] = await Promise.all([
    listAreas(ctx, { includeArchived: true }),
    listHabits(ctx, { includeArchived: false }),
    getDashboard(ctx),
  ]);
  return <AreasView areas={areas} habits={habits} expToday={Object.fromEntries(dashboard.areas.map((a) => [a.id, a.expToday]))} />;
}
