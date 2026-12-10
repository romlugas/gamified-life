import { t } from "@/i18n/fr";

export default function Loading() {
  return (
    <section className="page" aria-busy="true">
      <p className="sr-only" role="status">{t("common.loading")}</p>
      <div className="skeleton skeleton--title" aria-hidden="true" />
      <div className="skeleton" aria-hidden="true" />
      <div className="skeleton" aria-hidden="true" />
    </section>
  );
}
