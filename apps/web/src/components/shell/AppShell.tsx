"use client";

import { useState, type ReactNode } from "react";
import { t } from "@/i18n/fr";
import type { PlayerStatus } from "@/server/player-status";
import { Toaster } from "../Toaster";
import { PlayerLookProvider } from "../avatar/PlayerLook";
import { BottomNav } from "./BottomNav";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function AppShell({
  status,
  logout,
  children,
}: {
  status: PlayerStatus | null;
  logout: ReactNode;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const statPoints = status?.statPoints ?? 0;
  const unread = status?.unreadNotifications ?? 0;
  return (
    <div className="shell" data-collapsed={collapsed ? "true" : undefined}>
      <a href="#main" className="skip-link">
        {t("app.skipToContent")}
      </a>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        statPoints={statPoints}
        unread={unread}
        logout={logout}
      />
      <div className="shell__column">
        <TopBar status={status} />
        <main id="main" className="shell__main" tabIndex={-1}>
          <div className="shell__content">
            <PlayerLookProvider value={status?.character ? { character: status.character, tier: status.rankTier } : null}>{children}</PlayerLookProvider>
          </div>
        </main>
      </div>
      <BottomNav statPoints={statPoints} unread={unread} logout={logout} />
      <Toaster />
    </div>
  );
}
