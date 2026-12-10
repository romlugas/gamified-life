"use client";

import { Copy } from "lucide-react";
import { t } from "@/i18n/fr";
import { toastStore } from "@/client/toast-store";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** A discount code in a mono box with a "Copier" button (toast "Code copié"). Selectable by hand too. */
export function CodeBox({ code, name, big = false }: { code: string; name: string; big?: boolean }) {
  async function copy() {
    const ok = await copyText(code);
    toastStore.push(
      ok
        ? { tone: "success", icon: "sparkles", title: t("shop.codeCopied"), durationMs: 2500 }
        : { tone: "warning", icon: "circle-alert", title: t("shop.codeCopyFailed"), durationMs: 5000 },
    );
  }
  return (
    <div className={big ? "code-box code-box--big" : "code-box"}>
      <code aria-label={t("shop.codeLabel", { name })}>{code}</code>
      <button type="button" className="button button--secondary" aria-label={t("shop.copyLabel", { name })} onClick={() => void copy()}>
        <Copy size={16} aria-hidden="true" />
        <span>{t("shop.copy")}</span>
      </button>
    </div>
  );
}
