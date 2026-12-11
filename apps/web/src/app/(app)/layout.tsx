import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { t } from "@/i18n/fr";
import { getDb } from "@/server/db";
import { getAvatarCharacter } from "@/server/services";
import { getPlayerStatus } from "@/server/player-status";
import { logoutAction } from "@/server/auth/actions";
import { requireSession } from "@/server/auth/next";

// Every page of this group needs a session. Pages and server actions must still check for
// themselves, because a layout is not re-rendered on client-side navigation.
export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireSession();
  // Until a character is saved (new game, or a 1.0 player upgrading), everything leads to the choice (ADR 0003 D5).
  const character = await getAvatarCharacter(getDb());
  if (!character) redirect("/personnage/choix");
  const status = await getPlayerStatus(character);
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
