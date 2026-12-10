import { DashboardView } from "@/components/dashboard/DashboardView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, getDashboard, listHabits } from "@/server/services";

export default async function Home() {
  await requireSession();
  const ctx = createContext(getDb());
  const [dashboard, habits] = await Promise.all([getDashboard(ctx), listHabits(ctx)]);
  return <DashboardView dashboard={dashboard} habits={habits} />;
}
