"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { t } from "@/i18n/fr";

/**
 * Modal on desktop, bottom sheet on phone (design-system 5.7). Native <dialog>: focus trap, Esc and
 * focus return come from the browser. `alert` puts the focus on the element with `data-autofocus`
 * (the "Annuler" button of a destructive confirmation) and uses role="alertdialog".
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  alert = false,
  variant = "dialog",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  alert?: boolean;
  /** `panel`: a 480 px side panel on desktop and a full-screen page on phone (task, quest and skill details). */
  variant?: "dialog" | "panel";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={variant === "panel" ? "modal modal--panel" : "modal"}
      role={alert ? "alertdialog" : "dialog"}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open ? (
        <div className="modal__panel">
          <div className="modal__header">
            <h2 id={titleId}>{title}</h2>
            <button type="button" className="icon-button" aria-label={t("common.close")} onClick={onClose}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="modal__body">{children}</div>
          {footer ? <div className="modal__footer">{footer}</div> : null}
        </div>
      ) : null}
    </dialog>
  );
}
