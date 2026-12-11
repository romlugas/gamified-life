"use client";

import {
  Bell, ChevronsUp, Flame, FlameKindling, Shield, Sparkles, Undo2, Calendar, SlidersHorizontal, type LucideIcon,
} from "lucide-react";
import { PlayerHead } from "../avatar/PlayerLook";
import { useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatDate, formatSigned, formatTime } from "@/lib/format";
import { dayRelation, dayToDate, groupByGameDay } from "@/lib/game-ui";
import {
  listNotificationsAction, markAllNotificationsReadAction, markNotificationReadAction,
} from "@/server/actions/notifications";
import type { NotificationDto } from "@/server/services/notifications";

const PAGE_SIZE = 30;

const KIND_ICON: Record<string, { icon: LucideIcon; tone: string }> = {
  HABIT: { icon: Sparkles, tone: "exp" },
  LOGIN: { icon: Calendar, tone: "exp" },
  ADJUSTMENT: { icon: SlidersHorizontal, tone: "exp" },
  LEVEL_UP: { icon: ChevronsUp, tone: "accent" },
  RANK_UP: { icon: Shield, tone: "gold" },
  STREAK_LOST: { icon: FlameKindling, tone: "warning" },
  STREAK: { icon: Flame, tone: "flame" },
  REVERSED: { icon: Undo2, tone: "muted" },
};

type Filter = "all" | "unread";

/** Notifications page: grouped by game day, mark read / all read, cursor pagination (screens.md section 10). */
export function NotificationsView({
  initial, today, timeZone, dayStartHour,
}: {
  initial: { items: NotificationDto[]; nextCursor: string | null; unreadCount: number };
  today: string;
  timeZone: string;
  dayStartHour: number;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [items, setItems] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [unread, setUnread] = useState(initial.unreadCount);
  const [busy, setBusy] = useState(false);

  async function load(next: Filter, from: string | null) {
    setBusy(true);
    const result = await runAction(listNotificationsAction, {
      limit: PAGE_SIZE,
      unreadOnly: next === "unread",
      ...(from ? { cursor: from } : {}),
    });
    setBusy(false);
    if (!result.ok) return;
    setItems((current) => (from ? [...current, ...result.data.items] : result.data.items));
    setCursor(result.data.nextCursor);
    setUnread(result.data.unreadCount);
  }

  function changeFilter(next: Filter) {
    if (next === filter) return;
    setFilter(next);
    void load(next, null);
  }

  async function markRead(item: NotificationDto) {
    if (item.read) return;
    const result = await runAction(markNotificationReadAction, item.id);
    if (!result.ok) return;
    setUnread(result.data.unreadCount);
    setItems((current) => current.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
  }

  async function markAll() {
    setBusy(true);
    const result = await runAction(markAllNotificationsReadAction, undefined);
    setBusy(false);
    if (!result.ok) return;
    setUnread(0);
    setItems((current) => current.map((n) => ({ ...n, read: true })));
  }

  const groups = groupByGameDay(items, timeZone, dayStartHour);

  return (
    <section className="page" aria-busy={busy}>
      <div className="page__head">
        <h1 className="page__title">{t("page.notifications.title")}</h1>
        <button type="button" className="button button--secondary page__cta" disabled={busy || unread === 0} onClick={() => void markAll()}>
          {t("notif.markAll")}
        </button>
      </div>
      <div className="toolbar">
        <div role="group" aria-label={t("notif.filter")} className="segmented">
          <button type="button" aria-pressed={filter === "all"} onClick={() => changeFilter("all")}>{t("notif.filter.all")}</button>
          <button type="button" aria-pressed={filter === "unread"} onClick={() => changeFilter("unread")}>
            {t("notif.filter.unread")}{unread > 0 ? ` (${unread})` : ""}
          </button>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{t("notif.unreadCount", { n: unread })}</p>

      {items.length === 0 ? (
        <div className="empty">
          <span className="empty__icon" aria-hidden="true"><Bell size={48} /></span>
          <p className="empty__title">{filter === "unread" ? t("notif.empty.unread") : t("notif.empty.title")}</p>
          <p className="empty__help">{filter === "unread" ? t("notif.empty.unreadHelp") : t("notif.empty.help")}</p>
        </div>
      ) : (
        groups.map((group) => {
          const relation = dayRelation(group.day, today);
          const heading =
            relation === "today" ? t("notif.today") : relation === "yesterday" ? t("notif.yesterday") : formatDate(dayToDate(group.day));
          return (
            <div key={group.day} className="group">
              <h2 className="group__title">{heading}</h2>
              <ul className="notif-list">
                {group.items.map((item) => {
                  const meta = KIND_ICON[item.kind] ?? { icon: Bell, tone: "muted" };
                  const Icon = meta.icon;
                  return (
                    <li key={item.id} className="notif" data-unread={item.read ? undefined : "true"} data-tone={meta.tone}>
                      <button type="button" className="notif__button" onClick={() => void markRead(item)} aria-disabled={item.read}>
                        {item.kind === "RANK_UP" ? <span className="notif__head"><PlayerHead size="thumb" /></span> : <span className="notif__icon" aria-hidden="true"><Icon size={20} /></span>}
                        <span className="notif__body">
                          <span className="notif__title">
                            {item.read ? null : <span className="sr-only">{t("notif.unread")} </span>}
                            {item.title}
                          </span>
                          {item.body ? <span className="notif__text">{item.body}</span> : null}
                          {item.exp !== 0 || item.gold !== 0 ? (
                            <span className="notif__text num">
                              {[
                                item.exp !== 0 ? t("notif.exp", { amount: formatSigned(item.exp) }) : "",
                                item.gold !== 0 ? t("notif.gold", { amount: formatSigned(item.gold) }) : "",
                              ].filter(Boolean).join(" · ")}
                            </span>
                          ) : null}
                        </span>
                        <time className="notif__time" dateTime={item.createdAt}>{formatTime(item.createdAt, timeZone)}</time>
                        {item.read ? null : <span className="notif__dot" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })
      )}

      {cursor ? (
        <button type="button" className="button button--secondary load-more" disabled={busy} onClick={() => void load(filter, cursor)}>
          {t("notif.loadMore")}
        </button>
      ) : null}
    </section>
  );
}
