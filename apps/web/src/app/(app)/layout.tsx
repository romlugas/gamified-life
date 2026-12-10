import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { t } from "@/i18n/fr";
import { getPlayerStatus } from "@/server/player-status";
import { logoutAction } from "@/server/auth/actions";
import { requireSession } from "@/server/auth/next";

// Every page of this group needs a session. Pages and server actions must still check for
// themselves, because a layout is not re-rendered on client-side navigation.
export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireSession();
  const status = await getPlayerStatus();
  const logout = (
    <form action={logoutAction}>
      <button type="submit" className="nav-link">
        <LogOut size={20} aria-hidden="true" />
        <span className="nav-link__label">{t("nav.logout")}</span>
      </button>
    </form>
  );
  return (
    <AppShell status={status} logout={logout}>
      {children}
    </AppShell>
  );
}
