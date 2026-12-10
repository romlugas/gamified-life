import { t, type MessageKey } from "@/i18n/fr";

/** Stand-in for screens built in later tickets. */
export function PlaceholderPage({ title }: { title: MessageKey }) {
  return (
    <section className="page">
      <h1 className="page__title">{t(title)}</h1>
      <div className="empty">
        <p className="empty__title">{t("page.comingSoonTitle")}</p>
        <p className="empty__help">{t("common.comingSoon")}</p>
      </div>
    </section>
  );
}
