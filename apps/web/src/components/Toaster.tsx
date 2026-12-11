"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { t } from "@/i18n/fr";
import { toastStore, visibleToasts, type ToastItem } from "@/client/toast-store";
import { TOAST_ICONS } from "./ui/Icons";

function ToastView({ toast }: { toast: ToastItem }) {
  const [paused, setPaused] = useState(false);
  const remaining = useRef(toast.durationMs);
  const startedAt = useRef(0);

  useEffect(() => {
    if (paused) return;
    startedAt.current = Date.now();
    const timer = window.setTimeout(() => toastStore.dismiss(toast.id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(1000, remaining.current - (Date.now() - startedAt.current));
    };
  }, [paused, toast.id]);

  const Icon = TOAST_ICONS[toast.icon];
  return (
    <div
      className="toast"
      data-tone={toast.tone}
      data-large={toast.large ? "true" : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon className="toast__icon" size={toast.large ? 28 : 20} aria-hidden="true" />
      <div className="toast__body">
        <p className="toast__title">{toast.title}</p>
        {toast.detail ? <p className="toast__detail">{toast.detail}</p> : null}
      </div>
      {toast.action ? (
        <button
          type="button"
          className="toast__action"
          onClick={() => {
            toast.action?.onSelect();
            toastStore.dismiss(toast.id);
          }}
        >
          {toast.action.label}
        </button>
      ) : null}
      <button
        type="button"
        className="toast__close"
        aria-label={t("toast.dismiss")}
        onClick={() => toastStore.dismiss(toast.id)}
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Two live regions that always stay mounted: polite for gains and info, assertive for errors.
 * Desktop: bottom right. Phone: top, under the header (CSS).
 */
export function Toaster() {
  const all = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    toastStore.getServerSnapshot,
  );
  const { shown, hidden } = visibleToasts(all);
  return (
    <div className="toaster" role="region" aria-label={t("toast.region")}>
      <div role="status" aria-live="polite" className="toaster__list">
        {hidden > 0 ? <p className="toaster__more">{t("toast.more", { n: hidden })}</p> : null}
        {shown
          .filter((toast) => toast.tone !== "danger")
          .map((toast) => (
            <ToastView key={toast.id} toast={toast} />
          ))}
      </div>
      <div role="alert" className="toaster__list">
        {shown
          .filter((toast) => toast.tone === "danger")
          .map((toast) => (
            <ToastView key={toast.id} toast={toast} />
          ))}
      </div>
    </div>
  );
}
