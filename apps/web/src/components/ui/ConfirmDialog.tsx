"use client";

import { t } from "@/i18n/fr";
import { Modal } from "./Modal";

/** Destructive confirmation: alertdialog, the focus starts on "Annuler". */
export function ConfirmDialog({
  open, title, message, confirmLabel, busy, onConfirm, onCancel,
}: {
  open: boolean; title: string; message: string; confirmLabel: string; busy?: boolean;
  onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      alert
      footer={
        <>
          <button type="button" className="button button--secondary" onClick={onCancel} autoFocus data-autofocus>
            {t("common.cancel")}
          </button>
          <button type="button" className="button button--danger" onClick={onConfirm} disabled={busy}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="modal__text">{message}</p>
    </Modal>
  );
}
