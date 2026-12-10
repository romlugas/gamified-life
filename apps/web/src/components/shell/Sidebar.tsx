"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { t } from "@/i18n/fr";
import { NAV_ITEMS, isActive } from "./nav";

export function Sidebar({
  collapsed,
  onToggle,
  statPoints,
  unread,
  logout,
}: {
  collapsed: boolean;
  onToggle: () => void;
  statPoints: number;
  unread: number;
  logout: ReactNode;
}) {
  const pathname = usePathname();
  return (
    <aside className="sidebar" data-collapsed={collapsed ? "true" : undefined}>
      <Link href="/" className="sidebar__brand">
        <span className="sidebar__logo" aria-hidden="true">◇</span>
        <span className="sidebar__brand-name">{t("app.name")}</span>
      </Link>
      <nav aria-label={t("nav.main")} className="sidebar__nav">
        <ul>
          {NAV_ITEMS.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            const separated = index > 0 && item.group !== NAV_ITEMS[index - 1].group;
            const showBadge = item.statBadge && statPoints > 0;
            return (
              <li key={item.href} className={separated ? "sidebar__sep" : undefined}>
                <Link
                  href={item.href}
                  className="nav-link"
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? t(item.label) : undefined}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span className="nav-link__label">{t(item.label)}</span>
                  {showBadge ? (
                    <span className="nav-badge" title={t("nav.statPointsBadge", { n: statPoints })}>
                      <span aria-hidden="true">◆ {statPoints}</span>
                      <span className="sr-only">{t("nav.statPointsBadge", { n: statPoints })}</span>
                    </span>
                  ) : null}
                  {item.unreadBadge && unread > 0 ? (
                    <span className="nav-badge nav-badge--unread">
                      <span aria-hidden="true">{unread > 99 ? "99+" : unread}</span>
                      <span className="sr-only">{t("nav.unreadBadge", { n: unread })}</span>
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="sidebar__footer">
        {logout}
        <button
          type="button"
          className="nav-link"
          onClick={onToggle}
          aria-expanded={!collapsed}
          title={collapsed ? t("nav.expand") : undefined}
        >
          {collapsed ? (
            <PanelLeftOpen size={20} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={20} aria-hidden="true" />
          )}
          <span className="nav-link__label">{collapsed ? t("nav.expand") : t("nav.collapse")}</span>
        </button>
      </div>
    </aside>
  );
}
