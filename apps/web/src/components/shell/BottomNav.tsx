"use client";

import { Ellipsis, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { t } from "@/i18n/fr";
import { NAV_ITEMS, isActive } from "./nav";

export function BottomNav({ statPoints, unread, logout }: { statPoints: number; unread: number; logout: ReactNode }) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const slots = NAV_ITEMS.filter((item) => item.mobileSlot);
  const others = NAV_ITEMS.filter((item) => !item.mobileSlot);
  const moreActive = others.some((item) => isActive(pathname, item.href));

  // The sheet closes when the page changes.
  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    <>
      <nav className="bottom-nav" aria-label={t("nav.mobile")}>
        <ul>
          {slots.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="bottom-nav__item"
                  aria-current={active ? "page" : undefined}
                  aria-label={t(item.label)}
                >
                  <Icon size={22} aria-hidden="true" />
                  <span>{t(item.mobileSlot!.label)}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              className="bottom-nav__item"
              aria-haspopup="dialog"
              data-current={moreActive ? "true" : undefined}
              onClick={() => dialog.current?.showModal()}
            >
              <Ellipsis size={22} aria-hidden="true" />
              <span>{t("nav.more")}</span>
              {statPoints > 0 || unread > 0 ? <span className="bottom-nav__dot" aria-hidden="true" /> : null}
            </button>
          </li>
        </ul>
      </nav>
      <dialog
        ref={dialog}
        className="sheet"
        aria-labelledby="more-sheet-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="sheet__header">
          <h2 id="more-sheet-title">{t("nav.moreTitle")}</h2>
          <button
            type="button"
            className="icon-button"
            aria-label={t("common.close")}
            onClick={() => dialog.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <ul className="sheet__list">
          {others.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="nav-link"
                  aria-current={active ? "page" : undefined}
                  onClick={() => dialog.current?.close()}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span className="nav-link__label">{t(item.label)}</span>
                  {item.statBadge && statPoints > 0 ? (
                    <span className="nav-badge">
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
        <div className="sheet__footer">{logout}</div>
      </dialog>
    </>
  );
}
