import { redirect } from "next/navigation";
import { CharacterSheet } from "@/components/avatar/CharacterSheet";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, getDashboard, getSettings, getStats } from "@/server/services";

export const dynamic = "force-dynamic";

export default async function CharacterPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [dashboard, settings, stats] = await Promise.all([getDashboard(ctx), getSettings(ctx), getStats(ctx)]);
  if (!settings.avatarCharacter) redirect("/personnage/choix");
  const topAreas = [...dashboard.areas].sort((a, b) => b.level - a.level || a.sortOrder - b.sortOrder).slice(0, 3);
  return (
    <CharacterSheet
      character={settings.avatarCharacter}
      player={dashboard.player}
      ranks={settings.ranks}
      gold={dashboard.gold}
      streak={dashboard.login.streak}
      statPoints={dashboard.statPoints}
      attributes={stats.attributes}
      maxLevel={stats.maxLevel}
      areas={topAreas.map((a) => ({ id: a.id, name: a.name, level: a.level, color: a.barColor }))}
    />
  );
}
