import { redirect } from "next/navigation";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, getDashboard, getSettings, listHabits } from "@/server/services";

export default async function Home() {
  await requireSession();
  const ctx = createContext(getDb());
  const [dashboard, habits, settings] = await Promise.all([getDashboard(ctx), listHabits(ctx), getSettings(ctx)]);
  if (!settings.avatarCharacter) redirect("/personnage/choix");
  return <DashboardView dashboard={dashboard} habits={habits} character={settings.avatarCharacter} ranks={settings.ranks} />;
}
