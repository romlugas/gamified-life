"use client";

import { Bell, Coins, Flame } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatNumber } from "@/lib/format";
import { t } from "@/i18n/fr";
import type { PlayerStatus } from "@/server/player-status";
import { CHARACTER_NAMES } from "@/lib/illustrations";
import { AvatarFigure } from "../avatar/AvatarFigure";
import { currentItem } from "./nav";

export function TopBar({ status }: { status: PlayerStatus | null }) {
  const pathname = usePathname();
  const item = currentItem(pathname);
  const unread = status?.unreadNotifications ?? 0;
  return (
    <header className="topbar">
      <p className="topbar__title">{item ? t(item.label) : t("app.name")}</p>
      {status?.character ? (
        <Link href="/personnage" className="topbar__avatar" aria-label={t("avatar.thumbAlt", { name: CHARACTER_NAMES[status.character] })}>
          <AvatarFigure character={status.character} tier={status.rankTier} size="thumb" decorative />
        </Link>
      ) : null}
      {status ? (
        <div className="topbar__status" role="group" aria-label={t("topbar.status")}>
          <Link href="/" className="topbar__level">
            <span className="topbar__level-text">{t("topbar.level", { level: status.level })}</span>
            <span
              className="progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={status.levelPercent}
              aria-label={t("topbar.levelLabel", { level: status.level, percent: status.levelPercent })}
            >
              <span className="progress__fill" style={{ width: `${status.levelPercent}%` }} />
            </span>
            <span className="topbar__percent">{status.levelPercent} %</span>
          </Link>
          <Link href="/marketplace" className="topbar__gold">
            <Coins size={18} aria-hidden="true" />
            <span className="num">{t("topbar.gold", { amount: formatNumber(status.gold) })}</span>
          </Link>
          <span
            className="topbar__streak"
            data-empty={status.loginStreak === 0 ? "true" : undefined}
            title={status.loginStreak === 0 ? t("topbar.noStreak") : undefined}
          >
            <Flame size={18} aria-hidden="true" />
            {status.loginStreak > 0 ? (
              <span className="num">
                <span aria-hidden="true">{status.loginStreak}</span>
                <span className="sr-only">{t(status.loginStreak < 2 ? "topbar.streak.one" : "topbar.streak.other", { n: status.loginStreak })}</span>
              </span>
            ) : (
              <span className="sr-only">{t("topbar.noStreak")}</span>
            )}
          </span>
        </div>
      ) : null}
      <Link
        href="/notifications"
        className="icon-button topbar__bell"
        aria-label={
          unread > 0 ? t("topbar.notificationsUnread", { n: unread }) : t("topbar.notifications")
        }
      >
        <Bell size={20} aria-hidden="true" />
        {unread > 0 ? (
          <span className="topbar__count" aria-hidden="true">
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </Link>
    </header>
  );
}
