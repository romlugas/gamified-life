import { AreasView } from "@/components/areas/AreasView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, listAreas, listHabits } from "@/server/services";

export default async function AreasPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [areas, habits] = await Promise.all([
    listAreas(ctx, { includeArchived: true }),
    listHabits(ctx, { includeArchived: false }),
  ]);
  return <AreasView areas={areas} habits={habits} />;
}
