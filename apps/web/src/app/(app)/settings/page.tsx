import { LogOut } from "lucide-react";
import { SettingsView } from "@/components/settings/SettingsView";
import { t } from "@/i18n/fr";
import { getDb } from "@/server/db";
import { logoutAction } from "@/server/auth/actions";
import { requireSession } from "@/server/auth/next";
import { createContext, getDashboard, getSettings } from "@/server/services";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requireSession();
  const db = getDb();
  const ctx = createContext(db);
  const [settings, dashboard, user] = await Promise.all([
    getSettings(ctx),
    getDashboard(ctx),
    db.user.findFirst({ select: { username: true } }),
  ]);
  const logout = (
    <form action={logoutAction}>
      <button type="submit" className="button button--secondary">
        <LogOut size={20} aria-hidden="true" />
        <span>{t("nav.logout")}</span>
      </button>
    </form>
  );
  return (
    <SettingsView
      settings={settings}
      avatar={dashboard.avatar}
      username={user?.username ?? ""}
      currentTier={dashboard.player.rank.tier}
      rankName={dashboard.player.rank.name}
      logout={logout}
    />
  );
}
