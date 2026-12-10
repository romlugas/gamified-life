"use client";

import { t } from "@/i18n/fr";

/** Read failure of a screen (database unreachable, ...): a message and a retry, never a blank page. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="page">
      <div className="empty" role="alert">
        <p className="empty__title">{t("error.page.title")}</p>
        <p className="empty__help">{t("error.page.help")}</p>
        <button type="button" className="button button--primary" onClick={reset}>{t("common.retry")}</button>
      </div>
    </section>
  );
}
